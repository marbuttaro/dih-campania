import { sortEvents } from '../pages/eventi/eventsData'
import { useEffect, useState, type FormEvent } from 'react'
import { deleteEvent, listEvents, saveEvent, type CalendarEvent, type EventInput } from '../lib/calendar'
import { requireSupabase } from '../lib/supabase'
import { confirmAction } from './dialogs'

const empty: EventInput = {title:'',description:'',date:'',time:'',location:'',image:'/assets/events_bg.jpg',registration_url:'',published:false}
export function EventsAdmin() {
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
  },[])
  function edit(row?: CalendarEvent) {
    setOriginal(row); setNotice(''); setError(''); setImportId('')
    setForm(row ? {title:row.title,description:row.description,date:row.date,time:row.time,location:row.location,image:row.image,registration_url:row.registration_url,published:row.published} : {...empty})
  }
  async function save(e: FormEvent) {
    e.preventDefault()
    if (!form || busy) return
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
      setForm({...form,...data})
    } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  const field = (key: keyof EventInput, value: string | boolean) => setForm(f => f && ({...f,[key]:value}))
  return <section className="space-y-5">
    <div className="flex items-center justify-between"><h1 className="text-3xl">{form ? (original ? 'Modifica evento' : 'Nuovo evento') : 'Eventi'}</h1>
      {!form && <button disabled={loading} onClick={()=>edit()}>+ Nuovo evento</button>}</div>
    {error && <p className="error" role="alert">{error}</p>}{notice && <p role="status" className="success">{notice}</p>}
    {form ? <form onSubmit={save} className="panel space-y-4"><fieldset disabled={busy} className="space-y-4">
      {!original && <details><summary>Importa da Eventbrite</summary><label>ID evento Eventbrite<input value={importId} inputMode="numeric" onChange={e=>setImportId(e.target.value.trim())}/></label>
        <button type="button" className="secondary" disabled={!/^\d{5,20}$/.test(importId)} onClick={importEvent}>Importa dati</button></details>}
      <label>Titolo<input required maxLength={350} value={form.title} onChange={e=>field('title',e.target.value)}/></label>
      <label>Descrizione<textarea rows={4} maxLength={5000} value={form.description} onChange={e=>field('description',e.target.value)}/></label>
      <div className="grid gap-4 sm:grid-cols-2"><label>Data (AAAA-MM-GG o solo AAAA-MM)<input required placeholder="2027-01-20" pattern="[0-9]{4}-(0[1-9]|1[0-2])(-[0-9]{2})?" value={form.date} onChange={e=>field('date',e.target.value)}/></label>
        <label>Ora italiana<input type="time" value={form.time || ''} onChange={e=>field('time',e.target.value)}/></label></div>
      <label>Luogo<input value={form.location || ''} onChange={e=>field('location',e.target.value)}/></label>
      <label>Indirizzo immagine<input required value={form.image} onChange={e=>field('image',e.target.value)}/></label>
      <label>Link di iscrizione Eventbrite<input type="url" placeholder="https://www.eventbrite.it/e/…" value={form.registration_url || ''} onChange={e=>field('registration_url',e.target.value.trim())}/></label>
      <label><input type="checkbox" checked={form.published} onChange={e=>field('published',e.target.checked)}/>Pubblica sul sito</label>
      <div className="flex gap-3"><button>Salva evento</button><button type="button" className="secondary" onClick={()=>setForm(null)}>Annulla</button></div>
    </fieldset></form> : <>{loading ? <p role="status">Caricamento…</p> : rows.length === 0 && !error && <p>Nessun evento.</p>}
    {rows.map(row=><article className="panel flex flex-wrap items-center justify-between gap-4" key={row.id}><div>
      <h2>{row.title}</h2><p>{row.date} {row.time} · {row.published ? 'Pubblicato' : 'Bozza'}</p></div>
      <div className="flex gap-2"><button disabled={busy} onClick={()=>edit(row)}>Modifica</button>
      <button disabled={busy} className="danger" onClick={async()=>{
        if (!await confirmAction('Eliminare definitivamente “'+row.title+'” dal calendario?')) return
        setBusy(true); setError('')
        try { await deleteEvent(row); setRows(rows=>rows.filter(existing=>existing.id!==row.id)); setNotice('Evento eliminato.') } catch(e) { setError((e as Error).message) } finally { setBusy(false) }
      }}>Elimina</button></div></article>)}</>}
  </section>
}
