import { createClient } from '@supabase/supabase-js'
import { createHmac } from 'node:crypto'

const formKeys = { contatto: 'CONTACT', servizio: 'CONTACT', partner: 'COMMUNITY', soluzione: 'COMMUNITY', infosfera: 'INFOSFERA' }
const kinds = Object.keys(formKeys)
const servicePages = new Set(['/servizi','/trasformazione-digitale','/intelligenza-artificiale','/cybersecurity','/credito-d-imposta'])
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
const clean = value => typeof value === 'string' ? value.trim() : ''
const communityFields = new Set(('denominazionePartner legaleRappresentante piva sedeLegaleVia sedeLegaleCitta sedeLegaleProvincia sedeLegaleCap sedeOperativaVia sedeOperativaCitta sedeOperativaProvincia sedeOperativaCap tipologiaPartner descrizionePartner motivazioneAdesione modalitaAdesione tipologiaBeniServizi altreInformazioni ruolo iscrizioneConfindustria associazioneTerritoriale consensoDati consensoPrivacy consensoManifestazione denominazione cf tipologia presentazioneAziendale sitoWeb descrizioneEsigenza tecnologiaRichiesta attivitaSvolte').split(' '))
export function parseRequest(body) {
  if (!body || !uuid.test(body.id) || !['contatto','servizio','partner','soluzione'].includes(body.kind)) return null
  const {kind, id} = body
  const f = body.fields
  if (!f || typeof f !== 'object' || Array.isArray(f)) return null
  const community = kind === 'partner' || kind === 'soluzione'
  const source = clean(body.source).replace(/\.html$/,'').replace(/\/$/,'') || '/'
  if (!/^\/[a-z0-9/-]{0,150}$/.test(source) || (kind === 'servizio' && !servicePages.has(source)) || (community && source !== '/innova-co')) return null
  const firstname = clean(community ? f.nome : f.firstName)
  const lastname = clean(community ? f.cognome : f.lastName)
  const email = clean(f.email).toLowerCase()
  const phone = clean(community ? f.telefono : f.phone)
  if (!firstname || !lastname || firstname.length > 150 || lastname.length > 150 || phone.length > 80 || email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return null
  let message = clean(f.message)
  if (community) {
    if (f.consensoDati !== true || f.consensoPrivacy !== true || (kind === 'partner' && f.consensoManifestazione !== true)) return null
    const details = []
    for (const [key,value] of Object.entries(f)) {
      if (!communityFields.has(key) || value == null || value === '') continue
      const valueText = Array.isArray(value) ? value.filter(v => typeof v === 'string').join(', ') :
        typeof value === 'boolean' ? (value ? 'Sì' : 'No') : clean(value)
      details.push(key.replace(/([a-z])([A-Z])/g,'$1 $2') + ': ' + valueText)
    }
    message = details.join('\n')
  }
  if (!message || message.length > 18000) return null
  return {id,kind,source,firstname,lastname,email,phone,message}
}

const dbClient = () => createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}})
function formId(kind, env) { return env['HUBSPOT_FORM_' + formKeys[kind]] }
export async function deliver(db, id = null, env = process.env, send = fetch) {
  const available = kinds.filter(k => uuid.test(formId(k,env) || ''))
  if (!available.length || !/^\d+$/.test(env.HUBSPOT_PORTAL_ID || '')) return 0
  const {data, error} = await db.rpc('claim_crm_requests',{p_id:id,p_kinds:available,p_limit:id ? 1 : 8})
  if (error) throw error
  const host = {eu1:'api-eu1.hsforms.com',na1:'api.hsforms.com',na2:'api-na2.hsforms.com'}[env.HUBSPOT_REGION || 'na1']
  if (!host) throw new Error('Regione HubSpot non valida')
  const results = await Promise.all(data.map(async row => {
    const fields = ['email','firstname','lastname','phone','message'].filter(k => row[k]).map(name => ({
      objectTypeId:'0-1',name,value:name === 'message' ? [row.kind + ' · ' + row.source,row.message,'Rif. ' + row.id].join('\n') : row[name]
    }))
    try {
      const result = await send('https://' + host + '/submissions/v3/integration/submit/' + env.HUBSPOT_PORTAL_ID + '/' + formId(row.kind,env),{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields,context:{pageName:'Campania DIH · '+row.source}}),signal:AbortSignal.timeout(7000)
      })
      if (!result.ok) return 0
      const {error} = await db.from('crm_requests').update({sent_at:new Date().toISOString()}).eq('id',row.id)
      return error ? 0 : 1
    } catch { return 0 }
  }))
  return results.reduce((sum,n) => sum+n,0)
}

export async function crmHandler(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  try {
    if (req.method === 'GET') {
      if (!process.env.CRON_SECRET || req.headers.authorization !== 'Bearer '+process.env.CRON_SECRET) return res.status(401).end()
      const db = dbClient()
      let delivered = 0
      for (let batch = 0; batch < 5; batch++) {
        const count = await deliver(db)
        delivered += count
        if (count < 8) break
      }
      return res.status(200).json({delivered})
    }
    if (req.method !== 'POST') return res.status(405).end()
    if (!req.headers['content-type']?.startsWith('application/json')) return res.status(415).end()
    if (req.headers['sec-fetch-site'] === 'cross-site' || (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) return res.status(403).end()
    if (JSON.stringify(req.body ?? '').length > 24576) return res.status(413).end()
    const row = parseRequest(req.body)
    if (!row) return res.status(400).json({error:'Controlla nome, cognome, email e campi richiesti.'})
    const ip = (req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim()
    const db = dbClient()
    const key = createHmac('sha256',process.env.INFOSFERA_RATE_SECRET).update('crm:'+ip).digest('hex')
    const rate = await db.rpc('infosfera_rate_limit',{p_key:key,p_limit:20,p_seconds:3600})
    if (rate.error) throw rate.error
    if (!rate.data) return res.status(429).json({error:'Troppe richieste. Riprova più tardi.'})
    const {error} = await db.from('crm_requests').upsert(row,{onConflict:'id',ignoreDuplicates:true})
    if (error) throw error
    await deliver(db,row.id).catch(() => 0)
    return res.status(202).json({received:true})
  } catch { return res.status(503).json({error:'Servizio temporaneamente non disponibile. Riprova tra poco.'}) }
}
