import { describe, expect, it, vi } from 'vitest'
import { translateDraft, translationHandler } from '../server/translation.mjs'
import { translateBatch, translationModel } from '../server/openrouter.mjs'

const upper = async strings => strings.map(s => s.toUpperCase())
const request = async (method, body, deps, token = 'Bearer test', type = 'application/json') => {
  const response = {
    headers:{}, setHeader(name, value) { this.headers[name] = value },
    status(code) { this.code = code; return this },
    json(data) { this.data = data; return this }, end() { return this },
  }
  await translationHandler(deps)({method, body, headers:{authorization:token, 'content-type':type}}, response)
  return response
}

describe('English drafts', () => {
  it('only translates editorial text, preserving links, codes, numbers, attributes, and HTML excerpts', async () => {
    const source = {slug:'nuovo',status:'draft',title:'Bando 3/2027',tags:['Impresa'],
      excerpt:'<b>Testo</b> qui',content_html:'<p>Scadenza 12/06/2027. <a href="/news/ai" title="Dettagli">Leggi</a> <code>foo</code> <i translate="no">Brand</i> [gallery ids="12,18"]</p>'}
    const en = await translateDraft('articles', source, upper)
    expect(en).toEqual({title:'BANDO 3/2027',tags:['IMPRESA'],excerpt:'<b>TESTO</b> QUI',
      content_html:'<p>SCADENZA 12/06/2027. <a href="/news/ai" title="DETTAGLI">LEGGI</a> <code>foo</code> <i translate="no">Brand</i> [gallery ids="12,18"]</p>'})
    expect(source.title).toBe('Bando 3/2027')
  })
  it('keeps publication IDs, photo URLs and source date fields out of model requests', async () => {
    const batch = vi.fn(upper)
    const publication = {wpId:72,slug:'documento',data:'2027-01-19',titolo:'Aggiornamento'}
    const grant = await translateDraft('bandi', {scheda:{titolo:'Bando',abstract:['Sintesi'],pubblicazioni:[publication],id:'abc'}}, batch)
    expect(grant.scheda.pubblicazioni).toEqual([{...publication,titolo:'AGGIORNAMENTO'}])
    expect(grant.scheda.abstract).toEqual(['SINTESI'])
    const photos = [{url:'https://example.org/a.jpg',caption:'Foto di gruppo'}]
    expect(await translateDraft('calendar_events',{description:'Mostra',date:'2027-08-03',photos},batch))
      .toEqual({description:'MOSTRA', photos:[{...photos[0],caption:'FOTO DI GRUPPO'}]})
    expect(JSON.stringify(batch.mock.calls)).not.toMatch(/2027|a\.jpg|documento|72/)
  })
  it('rejects repeated or missing numeric tokens and invalid draft arrays', async () => {
    await expect(translateDraft('articles',{title:'Bando 18 con 4 posti'},async () => ['Funding ⟦1⟧ ⟦1⟧'])).rejects.toMatchObject({status:502})
    await expect(translateDraft('bandi',{scheda:{pubblicazioni:[null]}},upper)).rejects.toMatchObject({status:400})
    await expect(translateDraft('calendar_events',{photos:[null]},upper)).rejects.toMatchObject({status:400})
    await expect(translateDraft('other',{},upper)).rejects.toMatchObject({status:400})
  })
  it('rejects invalid provider output and insufficient credit', async () => {
    await expect(translateBatch(['Testo'],'fixture',async () => Response.json({choices:[{message:{content:'{}'}}]}))).rejects.toMatchObject({status:502})
    await expect(translateBatch(['Testo'],'fixture',async () => new Response(null,{status:402}))).rejects.toThrow('Credito')
  })
})

describe('protected translation settings and generation', () => {
  it('requires an authenticated editor even for configuration status', async () => {
    const getKey = vi.fn()
    expect((await request('GET',null,{getKey},'')).code).toBe(401)
    for (const method of ['GET','PUT','DELETE','POST']) expect((await request(method,{}, {allowed:async()=>false,getKey})).code).toBe(403)
    expect(getKey).not.toHaveBeenCalled()
  })
  it('returns status only, and disables generation when the key is removed', async () => {
    let saved = null
    const deps = {allowed:async()=>true, getKey:async()=>saved,setKey:async k=>{saved=k},removeKey:async()=>{saved=null},batch:upper}
    const body = {kind:'articles',source:{title:'Titolo'}}
    expect((await request('POST',body,deps)).code).toBe(409)
    const set = await request('PUT',{key:' test '},deps)
    expect(set.data).toEqual({configured:true,model:translationModel})
    expect(saved).toBe('test')
    expect((await request('GET',null,deps)).headers['Cache-Control']).toContain('no-store')
    expect((await request('POST',body,deps)).data).toEqual({en:{title:'TITOLO'}})
    expect((await request('DELETE',null,deps)).data.configured).toBe(false)
    expect((await request('POST',body,deps)).code).toBe(409)
  })
})
