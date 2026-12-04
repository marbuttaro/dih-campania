import { TranslationPanel } from './TranslationPanel'
import { EventEnglishFields } from './EnglishFields'
import type { EventEnglish } from '../lib/translations'
import { eventIsPast, sortEvents } from '../pages/eventi/eventsData'
import { useEffect, useState, type FormEvent } from 'react'
import { deleteEvent, listEvents, saveEvent, useRomeDate, type CalendarEvent, type EventInput } from '../lib/calendar'
import { requireSupabase } from '../lib/supabase'
import { uploadMedia } from '../lib/articles'
import { confirmAction } from './dialogs'

const empty: EventInput = {title:'',description:'',date:'',time:'',location:'',image:'/assets/events_bg.jpg',registration_url:'',report:'',photos:[],published:false}
export function EventsAdmin() {
  const today = useRomeDate()
  const [revision, setRevision] = useState(0)
  const [dirty, setDirty] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [rows,setRows] = useState<CalendarEvent[]>([])
  const [original,setOriginal] = useState<CalendarEvent>()
  const [form,setForm] = useState<EventInput | null>(null)
  const [importId,setImportId] = useState('')
  const [notice,setNotice] = useState('')
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const [loading,setLoading] = useState(true)
  useEffect(() => {
    let alive = true
    listEvents().then(data => { if (alive) setRows(data) }).catch(e => { if (alive) setError(e.message) }).finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  },[revision])
  useEffect(() => {
    if (!form || (!dirty && !uploading)) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [form, dirty, uploading])
  function refresh() { setLoading(true); setError(''); setRevision(v => v + 1) }
  async function close() {
    if (dirty && !await confirmAction('Uscire senza salvare le modifiche all’evento?')) return
    setForm(null); refresh()
  }
  function edit(row?: CalendarEvent) {
    setOriginal(row); setDirty(false); setNotice(''); setError(''); setImportId('')
    setForm(row ? {title:row.title,description:row.description,date:row.date,time:row.time,location:row.location,image:row.image,registration_url:row.registration_url,report:row.report,photos:row.photos,published:row.published,en:row.en} : {...empty})
  }
  function updateEnglish(en: EventEnglish) {
    setForm(current => current && ({...current, en}))
    setDirty(true)
  }
  async function save(e: FormEvent) {
    e.preventDefault()
    if (!form || busy || uploading) return
    setBusy(true); setError('')
    try {
      const row = await saveEvent(form,original)
      setRows(rows => sortEvents([...rows.filter(existing => existing.id !== row.id),row]))
      setForm(null); setNotice('Evento salvato.')
    }
    catch (err) { setError((err as Error).message) } finally { setBusy(false) }
  }
  async function importEvent() {
    if (!form || !/^\d{5,20}$/.test(importId) || busy) return
    setBusy(true); setError('')
    try {
      const session = await requireSupabase().auth.getSession()
      const response = await fetch('/api/eventbrite?id='+encodeURIComponent(importId),{headers:{Authorization:'Bearer '+session.data.session?.access_token}})
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Accesso Eventbrite non riuscito.')
      setDirty(true); setForm({...form,...data})
    } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  async function addPhotos(files: File[]) {
    if (!files.length || busy || uploading) return
    setUploading(true); setError('')
    try {
      for (const file of files) {
        if (!['image/jpeg','image/png','image/webp','image/avif','image/gif'].includes(file.type)) {
          throw new Error('Scegli una foto JPEG, PNG, WebP, AVIF o GIF.')
        }
        const url = await uploadMedia(file)
        setForm(current => current && ({ ...current, photos: [...current.photos, {url, caption:''}] }))
      }
    } catch (err) { setError((err as Error).message) } finally { setUploading(false) }
  }
  const field = (key: keyof EventInput, value: string | boolean) => setForm(f => f && ({...f,[key]:value}))
  return <section className="space-y-5">
    <div className="flex items-center justify-between"><h1 className="text-3xl">{form ? (original ? 'Modifica evento' : 'Nuovo evento') : 'Eventi'}</h1>
      {!form && <div className="flex flex-wrap gap-2"><button className="secondary" disabled={loading || busy} onClick={refresh}>Aggiorna elenco</button>
        <button disabled={loading || busy} onClick={()=>edit()}>+ Nuovo evento</button></div>}</div>
    {error && <p className="error" role="alert">{error}</p>}{notice && <p role="status" className="success">{notice}</p>}
    {form ? <form onChange={() => setDirty(true)} onSubmit={save} className="panel space-y-4"><fieldset disabled={busy || uploading} className="space-y-4">
      {!original && <details><summary>Importa da Eventbrite</summary><label>ID evento Eventbrite<input value={importId} inputMode="numeric" onChange={e=>setImportId(e.target.value.trim())}/></label>
        <button type="button" className="secondary" disabled={!/^\d{5,20}$/.test(importId)} onClick={importEvent}>Importa dati</button></details>}
      <label>Titolo<input required maxLength={350} value={form.title} onChange={e=>field('title',e.target.value)}/></label>
      <label>Descrizione<textarea rows={4} maxLength={5000} value={form.description} onChange={e=>field('description',e.target.value)}/></label>
      <div className="grid gap-4 sm:grid-cols-2"><label>Data (AAAA-MM-GG o solo AAAA-MM)<input required placeholder="2027-01-20" pattern="[0-9]{4}-(0[1-9]|1[0-2])(-[0-9]{2})?" value={form.date} onChange={e=>field('date',e.target.value)}/></label>
        <label>Ora italiana<input type="time" value={form.time || ''} onChange={e=>field('time',e.target.value)}/></label></div>
      <label>Luogo<input value={form.location || ''} onChange={e=>field('location',e.target.value)}/></label>
      <label>Indirizzo immagine<input required value={form.image} onChange={e=>field('image',e.target.value)}/></label>
      <label>Link di iscrizione Eventbrite<input type="url" placeholder="https://www.eventbrite.it/e/…" value={form.registration_url || ''} onChange={e=>field('registration_url',e.target.value.trim())}/></label>
      <section className="space-y-3"><h2 className="text-xl">Materiale post evento</h2>
        <p className="text-sm">Il resoconto e le foto compaiono nella scheda pubblica dopo la data dell’evento.</p>
        <label>Resoconto<textarea rows={6} value={form.report} onChange={e=>field('report',e.target.value)}/></label>
        <label>Carica foto<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,image/gif" onChange={e=>{
          const files = Array.from(e.currentTarget.files || [])
          e.currentTarget.value = ''
          void addPhotos(files)
        }}/></label>
        {uploading && <p role="status">Caricamento foto…</p>}
        {form.photos.map((photo,index) => <div key={photo.url} className="flex flex-wrap items-end gap-3">
          <img src={photo.url} alt="" className="size-20 rounded object-cover"/>
          <label className="min-w-0 flex-1">Didascalia foto {index+1}<input value={photo.caption} onChange={e=>{
            const caption = e.target.value
            setForm(f => f && ({...f,photos:f.photos.map(p => p.url === photo.url ? {...p,caption} : p)}))
          }}/></label>
          <button type="button" className="secondary" aria-label={'Rimuovi foto '+(index+1)} onClick={()=>{
            setDirty(true); setForm(f => f && ({...f,photos:f.photos.filter(p => p.url !== photo.url)}))
          }}>Rimuovi</button>
        </div>)}
      </section>
      <TranslationPanel<EventEnglish> kind="calendar_events" source={() => ({
        title: form.title, description: form.description, location: form.location, report: form.report, photos: form.photos,
      })} onChange={updateEnglish} onBusyChange={setBusy} disabled={busy || uploading}>
        <EventEnglishFields value={form.en || {}} onChange={updateEnglish} photos={form.photos} />
      </TranslationPanel>
      <label><input type="checkbox" checked={form.published} onChange={e=>field('published',e.target.checked)}/>Pubblica sul sito</label>
      <div className="flex gap-3"><button>Salva evento</button><button type="button" className="secondary" onClick={close}>Annulla</button></div>
    </fieldset></form> : <>{loading ? <p role="status">Caricamento…</p> : rows.length === 0 && !error && <p>Nessun evento.</p>}
    {!loading && rows.map(row=><article className="panel flex flex-wrap items-center justify-between gap-4" key={row.id}><div>
      <h2>{row.title}</h2><p>{row.date} {row.time} · {row.published ? 'Pubblicato' : 'Bozza'}{eventIsPast(row,today) && ' · Evento passato'}</p></div>
      <div className="flex gap-2"><button disabled={busy} onClick={()=>edit(row)}>Modifica</button>
      <button disabled={busy} className="danger" onClick={async()=>{
        if (!await confirmAction('Eliminare definitivamente “'+row.title+'” dal calendario?')) return
        setBusy(true); setError('')
        try { await deleteEvent(row); setRows(rows=>rows.filter(existing=>existing.id!==row.id)); setNotice('Evento eliminato.') } catch(e) { setError((e as Error).message) } finally { setBusy(false) }
      }}>Elimina</button></div></article>)}</>}
  </section>
}
