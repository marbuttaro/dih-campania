import { describe, expect, it, vi } from 'vitest'
// @ts-expect-error server modules run directly on Node
import { parseRequest, deliver } from '../server/crm.mjs'
// @ts-expect-error server modules run directly on Node
import { readEvent } from '../server/eventbrite.mjs'

const id='41d11207-f875-487d-bd1f-5240df83df52'
const basic = {firstName:'Ada',lastName:'Test',email:' ADA@example.org ',phone:'123',message:'Informazioni'}
describe('Raccolta e destinazione delle richieste',()=>{
  it.each(['/servizi','/credito-d-imposta','/trasformazione-digitale','/cybersecurity','/intelligenza-artificiale'])('riconosce %s',source=>{
    expect(parseRequest({fields:basic,id,source,kind:'servizio'})).toMatchObject({email:'ada@example.org',source})
  })
  it('conserva i dettagli e i consensi della community',()=>{
    const fields = {nome:'Ada',cognome:'Test',email:'a@example.org',motivazioneAdesione:'Robotica',modalitaAdesione:['Beni'],consensoPrivacy:true,consensoDati:true,consensoManifestazione:true}
    const request = {id,kind:'partner',source:'/innova-co',fields}
    expect(parseRequest(request).message).toContain('motivazione Adesione: Robotica')
    expect(parseRequest({...request,fields:{...fields,consensoPrivacy:false}})).toBeNull()
  })
  it('rifiuta richieste senza email e tipologie interne',()=>{
    expect(parseRequest({id,source:'/',kind:'contatto',fields:{...basic,email:''}})).toBeNull()
    expect(parseRequest({id,source:'/',kind:'infosfera',fields:basic})).toBeNull()
  })
  it.each([['contatto','CONTACT'],['servizio','CONTACT'],['soluzione','COMMUNITY'],['partner','COMMUNITY'],['infosfera','INFOSFERA']])('instrada %s sul modulo previsto',async(kind,key)=>{
    const eq=vi.fn().mockResolvedValue({error:null})
    const db={rpc:vi.fn().mockResolvedValue({data:[{id,kind,source:'/innova-co',email:'a@example.org',firstname:'Ada',message:'Prova'}]}),from:()=>({update:()=>({eq})})}
    const send=vi.fn().mockResolvedValue({ok:true})
    expect(await deliver(db,id,{HUBSPOT_PORTAL_ID:'123',HUBSPOT_REGION:'eu1',['HUBSPOT_FORM_'+key]:id},send)).toBe(1)
    expect(send.mock.calls[0][0]).toBe('https://api-eu1.hsforms.com/submissions/v3/integration/submit/123/'+id)
    expect(eq).toHaveBeenCalledWith('id',id)
    send.mockResolvedValue({ok:false});eq.mockClear()
    expect(await deliver(db,id,{HUBSPOT_PORTAL_ID:'123',['HUBSPOT_FORM_'+key]:id},send)).toBe(0)
    expect(eq).not.toHaveBeenCalled()
  })
})
describe('Importazione eventi',()=>{
  const event={organization_id:'123',listed:true,status:'live',start:{utc:'2027-01-21T12:15:00Z'},name:{text:'Incontro'},url:'https://www.eventbrite.it/e/incontro-1234567'}
  it('importa solo eventi della propria organizzazione e converte l’ora italiana',async()=>{
    const send=vi.fn().mockResolvedValueOnce({ok:true,json:async()=>event}).mockResolvedValueOnce({ok:true,json:async()=>({organizations:[{id:'123'}]})})
    expect(await readEvent('1234567','test',send)).toMatchObject({title:'Incontro',date:'2027-01-21',time:'13:15',registration_url:event.url})
  })
  it('rifiuta eventi di altri organizzatori',async()=>{
    const send=vi.fn().mockResolvedValueOnce({ok:true,json:async()=>event}).mockResolvedValueOnce({ok:true,json:async()=>({organizations:[{id:'456'}]})})
    await expect(readEvent('1234567','test',send)).rejects.toThrow('altro organizzatore')
  })
})
