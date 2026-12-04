// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ArticleForm } from '../src/cms/ArticleForm'
import { BandoForm } from '../src/cms/BandoForm'
import { EventsAdmin } from '../src/cms/EventsAdmin'
import { AiSettings } from '../src/cms/AiSettings'
import { confirmAction } from '../src/cms/dialogs'
import { translationRequest } from '../src/cms/translationApi'
import { saveArticle } from '../src/lib/articles'
import { saveBando, type BandoRecord } from '../src/lib/bandi'
import { listEvents, saveEvent, type CalendarEvent } from '../src/lib/calendar'

vi.mock('../src/cms/dialogs', async original => ({ ...await original<typeof import('../src/cms/dialogs')>(), confirmAction:vi.fn() }))
vi.mock('../src/cms/translationApi', () => ({ translationRequest: vi.fn() }))
vi.mock('../src/lib/articles', async original => ({ ...await original<typeof import('../src/lib/articles')>(), saveArticle:vi.fn() }))
vi.mock('../src/lib/bandi', async original => ({ ...await original<typeof import('../src/lib/bandi')>(), saveBando:vi.fn() }))
vi.mock('../src/lib/calendar', async original => ({ ...await original<typeof import('../src/lib/calendar')>(), listEvents:vi.fn(), saveEvent:vi.fn() }))
afterEach(() => { cleanup(); vi.resetAllMocks() })

const ai = vi.mocked(translationRequest)
const translate = () => fireEvent.click(screen.getByRole('button', {name:'Traduci con AI'}))

describe('Redazione bilingue', () => {
  it('traduce una nuova news dalla bozza corrente e salva solo dopo la revisione', async () => {
    ai.mockResolvedValue({en:{title:'Digital news',content_html:'<p>New funding</p>'}})
    render(<ArticleForm article={null} categories={[]} onSaved={vi.fn()} onClose={vi.fn()} />)
    fireEvent.change(screen.getByLabelText('Titolo', {exact:true}), {target:{value:'News sul digitale'}})
    translate()
    const english = await screen.findByLabelText('Titolo (EN)')
    expect(ai).toHaveBeenCalledWith('POST', {kind:'articles', source:expect.objectContaining({title:'News sul digitale'})})
    expect(saveArticle).not.toHaveBeenCalled()
    fireEvent.change(english, {target:{value:'Digital update'}})
    fireEvent.click(screen.getByRole('button', {name:'Salva articolo'}))
    await waitFor(() => expect(saveArticle).toHaveBeenCalledOnce())
    expect(vi.mocked(saveArticle).mock.calls[0][0]).toMatchObject({title:'News sul digitale',en:{title:'Digital update',content_html:'<p>New funding</p>'}})
  })
  it('legge i campi bando non salvati e conserva i riferimenti alle pubblicazioni', async () => {
    const source={wpId:7,titolo:'Avviso',slug:'avviso',data:'2026-01-02'}
    const record:BandoRecord = {id:'grant',version:3,updated_at:'2026-01-01',published:false,deleted_at:null,
      scheda:{titolo:'Bando',ente:'Regione',tipologia:'Incentivo',abstract:['Sintesi'],livello:'Regionale',destinatari:['medie'],ambiti:[],modalita:'sportello',pubblicazioni:[source]}}
    const en={scheda:{titolo:'Grant',pubblicazioni:[{...source,titolo:'Notice'}]}}
    ai.mockResolvedValue({en})
    render(<BandoForm record={record} records={[record]} onClose={vi.fn()} onSaved={vi.fn()} />)
    fireEvent.change(screen.getByLabelText('Titolo',{exact:true}),{target:{value:'Bando aggiornato'}})
    translate()
    await screen.findByLabelText('Titolo (EN)')
    expect(ai).toHaveBeenCalledWith('POST',{kind:'bandi',source:{scheda:expect.objectContaining({titolo:'Bando aggiornato',pubblicazioni:[source]})}})
    expect(saveBando).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Titolo pubblicazione 1 (EN)'),{target:{value:'Updated notice'}})
    fireEvent.click(screen.getByRole('button',{name:'Salva bando'}))
    await waitFor(() => expect(saveBando).toHaveBeenCalledWith('grant',expect.objectContaining({titolo:'Bando aggiornato'}),false,record,
      {scheda:{titolo:'Grant',pubblicazioni:[{...source,titolo:'Updated notice'}]}}))
  })
  it('conserva inglese e foto esistenti dopo un errore del provider', async () => {
    const photo={url:'https://example.org/a.jpg',caption:'Laboratorio'}
    const row:CalendarEvent={id:'event',title:'Incontro',description:'Originale',date:'2027-01-01',image:'/assets/events_bg.jpg',report:'',published:true,version:4,
      photos:[photo],en:{title:'Meeting',photos:[{...photo,caption:'Workshop'}]}}
    vi.mocked(listEvents).mockResolvedValue([row]);vi.mocked(saveEvent).mockResolvedValue(row)
    ai.mockRejectedValue(new Error('Servizio temporaneamente non disponibile.'))
    render(<EventsAdmin />)
    fireEvent.click(await screen.findByRole('button',{name:'Modifica',exact:true}))
    fireEvent.click(screen.getByRole('button',{name:'Modifica campi inglesi'}))
    fireEvent.change(screen.getByLabelText('Didascalia foto 1 (EN)'),{target:{value:'Live workshop'}})
    translate()
    expect((await screen.findByRole('alert')).textContent).toContain('temporaneamente')
    expect((screen.getByLabelText('Didascalia foto 1 (EN)') as HTMLInputElement).value).toBe('Live workshop')
    fireEvent.click(screen.getByRole('button',{name:'Salva evento'}))
    await waitFor(() => expect(saveEvent).toHaveBeenCalledWith(expect.objectContaining({photos:[photo],en:{title:'Meeting',photos:[{...photo,caption:'Live workshop'}]}}),row))
  })
  it('mostra solo lo stato della chiave e azzera il campo dopo il salvataggio', async () => {
    ai.mockResolvedValueOnce({configured:true,model:'deepseek/test'}).mockResolvedValueOnce({configured:true})
    render(<AiSettings />)
    const input=await screen.findByLabelText('Nuova chiave API OpenRouter') as HTMLInputElement
    expect(input.value).toBe('');expect(input.type).toBe('password')
    fireEvent.change(input,{target:{value:'example-key-for-test'}})
    fireEvent.click(screen.getByRole('button',{name:'Sostituisci chiave'}))
    await screen.findByText('Chiave OpenRouter salvata.')
    expect(ai).toHaveBeenCalledWith('PUT',{key:'example-key-for-test'})
    expect(input.value).toBe('')
  })
  it('richiede conferma per rimuovere la chiave e aggiorna lo stato dal server', async () => {
    ai.mockResolvedValueOnce({configured:true,model:'deepseek/test'}).mockResolvedValueOnce({configured:false,model:'deepseek/test'})
    vi.mocked(confirmAction).mockResolvedValueOnce(false).mockResolvedValueOnce(true)
    render(<AiSettings />)
    const remove=await screen.findByRole('button',{name:'Rimuovi chiave'})
    fireEvent.click(remove)
    await waitFor(() => expect(confirmAction).toHaveBeenCalledTimes(1))
    expect(ai).not.toHaveBeenCalledWith('DELETE')
    fireEvent.click(remove)
    await screen.findByText('Da configurare')
    expect(ai).toHaveBeenCalledWith('DELETE')
    expect(screen.queryByRole('button',{name:'Rimuovi chiave'})).toBeNull()
  })
})
