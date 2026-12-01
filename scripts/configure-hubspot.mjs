// Run locally with node --env-file=.env scripts/configure-hubspot.mjs.
// The token needs access to forms, account info and the user directory.
import { readFile, writeFile } from 'node:fs/promises'

const token = process.env.HUBSPOT_ACCESS_TOKEN
if (!token) throw new Error('Manca HUBSPOT_ACCESS_TOKEN nel .env del progetto.')
const targets = [
  ['CONTACT','Contatti e servizi',['info@campaniadih.it']],
  ['COMMUNITY','Community Innova.co',['paonessa@campaniadih.it','ferraro@campaniadih.it']],
  ['INFOSFERA','Accesso a Infosfera',[]]
]
const origin = 'https://api.hubapi.com'
async function api(path,method='GET',body) {
  const url = new URL(path,origin)
  if (url.origin !== origin) throw new Error('Origine HubSpot inattesa.')
  const response = await fetch(url,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body && JSON.stringify(body),signal:AbortSignal.timeout(15000)})
  if (!response.ok) {
    const details = await response.json().catch(() => ({}))
    throw new Error('HubSpot '+method+' '+url.pathname+' — HTTP '+response.status+' '+(details.message || details.category || ''))
  }
  return response.json()
}
async function pages(path) {
  const rows=[]
  while (path) {
    const page=await api(path)
    rows.push(...page.results)
    path=page.paging?.next?.link
  }
  return rows
}
const [account,users,forms]=await Promise.all([api('/account-info/v3/details'),pages('/settings/v3/users/?limit=100'),pages('/marketing/v3/forms/?limit=100')])
const recipients = new Map(users.map(user=>[user.email?.toLowerCase(),String(user.id)]))
if (process.env.HUBSPOT_PORTAL_ID && String(account.portalId) !== process.env.HUBSPOT_PORTAL_ID) {
  throw new Error('La chiave appartiene a un portale diverso da quello configurato.')
}
if (!users.some(user => user.email?.toLowerCase().endsWith('@campaniadih.it'))) {
  throw new Error('Nessun utente Campania DIH identificato nel portale.')
}
const region = String(account.dataHostingLocation || '').toLowerCase()
if (!account.portalId || !['na1','na2','eu1'].includes(region)) throw new Error('Verificare il portale e la regione di hosting prima di configurare i moduli.')
const config = {HUBSPOT_PORTAL_ID:String(account.portalId),HUBSPOT_REGION:region}
for (const [key,label,emails] of targets) {
  const name='Campania DIH sito — '+label
  const matches=forms.filter(f=>!f.archived && f.name===name)
  if (matches.length>1) throw new Error('Nome modulo duplicato: '+name)
  const missing = emails.filter(email => !recipients.has(email))
  if (missing.length) console.warn(label+' — notifiche in attesa per '+missing.join(', '))
  const notifyRecipients = emails.filter(email => recipients.has(email)).map(email => recipients.get(email))
  let form=matches[0]
  if (!form) {
    const fields = [['firstname','Nome','single_line_text'],['lastname','Cognome','single_line_text'],['email','Email','email'],['phone','Telefono','phone'],['message','Richiesta','multi_line_text']].map(([name,label,fieldType])=>({
      name,label,fieldType,objectTypeId:'0-1',hidden:false,required:name==='email',dependentFields:[],
      ...(name==='email' && {validation:{blockedEmailDomains:[],useDefaultBlockList:false}}),
      ...(name==='phone' && {useCountryCodeSelect:false,validation:{minAllowedDigits:1,maxAllowedDigits:30}})
    }))
    const now = new Date().toISOString()
    form=await api('/marketing/v3/forms','POST',{
      name,formType:'hubspot',archived:false,createdAt:now,updatedAt:now,
      fieldGroups:fields.map(field=>({groupType:'default_group',richTextType:'text',fields:[field]})),
      legalConsentOptions:{type:'none'},
      displayOptions:{renderRawHtml:false,theme:'default_style',submitButtonText:'Invia richiesta',style:{
        backgroundWidth:'100%',fontFamily:'Arial, sans-serif',helpTextColor:'#334155',helpTextSize:'14px',
        labelTextColor:'#0f172a',labelTextSize:'16px',legalConsentTextColor:'#334155',legalConsentTextSize:'14px',
        submitAlignment:'left',submitColor:'#013167',submitFontColor:'#ffffff',submitSize:'16px'
      }},
      configuration:{language:'it',notifyRecipients,notifyContactOwner:false,createNewContactForNewEmail:true,
        allowLinkToResetKnownValues:false,cloneable:true,editable:true,archivable:true,lifecycleStages:[],
        prePopulateKnownValues:false,recaptchaEnabled:false,postSubmitAction:{type:'thank_you',value:'Richiesta ricevuta.'}}
    })
  } else if (form.configuration.notifyContactOwner ||
      JSON.stringify((form.configuration.notifyRecipients || []).map(String).sort()) !== JSON.stringify([...notifyRecipients].sort())) {
    await api('/marketing/v3/forms/'+form.id,'PATCH',{configuration:{...form.configuration,notifyRecipients,notifyContactOwner:false}})
  }
  const saved=await api('/marketing/v3/forms/'+form.id)
  const properties = new Set(saved.fieldGroups.flatMap(group => group.fields.map(field => field.name)))
  if (!['firstname','lastname','email','phone','message'].every(key => properties.has(key))) {
    throw new Error('Campi mancanti nel modulo '+name)
  }
  const verified=new Set((saved.configuration.notifyRecipients || []).map(String))
  if (saved.configuration.notifyContactOwner || verified.size!==notifyRecipients.length || notifyRecipients.some(id=>!verified.has(id))) {
    throw new Error('Destinatari non confermati per '+name)
  }
  config['HUBSPOT_FORM_'+key]=saved.id
}
const old=await readFile('.env','utf8')
const keep=old.split('\n').filter(line=>!(line.split('=')[0] in config))
await writeFile('.env',keep.join('\n').trimEnd()+'\n'+Object.entries(config).map(([k,v])=>k+'='+v).join('\n')+'\n',{mode:0o600})
console.log('Tre moduli verificati. Identificativi salvati nel .env locale.')
