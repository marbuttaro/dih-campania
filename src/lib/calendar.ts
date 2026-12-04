import { isEnglish } from './language'
import { englishEvent, type EventEnglish } from './translations'
import { useEffect, useMemo, useState } from 'react'
import { requireSupabase } from './supabase'
import { sortEvents, todayInRome, type EventItem, type EventPhoto } from '../pages/eventi/eventsData'

export type CalendarEvent = EventItem & { en?: EventEnglish | null; published: boolean; version: number; report: string; photos: EventPhoto[] }
export type EventInput = Omit<CalendarEvent, 'id' | 'version'>
export function useRomeDate() {
  const [day, setDay] = useState(() => todayInRome())
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const update = () => {
      clearTimeout(timer)
      setDay(todayInRome())
      // Midnight in Rome always falls on a whole UTC hour, including DST changes.
      timer = setTimeout(update, 3600000 - Date.now() % 3600000)
    }
    update()
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return day
}

export function usePublicEvents(detailId: string | null = null) {
  const today = useRomeDate()
  const [events,setEvents] = useState<EventItem[]>([])
  const [state,setState] = useState<'loading'|'ready'|'error'>('loading')
  useEffect(() => {
    let alive = true
    async function load() {
      if (detailId === null) return listEvents(true)
      const {data,error} = await requireSupabase().from('calendar_events').select('*').eq('id',detailId).eq('published',true).limit(1)
      if (error) throw error
      const rows = data as CalendarEvent[]
      return isEnglish() ? rows.map(englishEvent) : rows
    }
    load().then(rows => {
      if (alive) { setEvents(rows); setState('ready') }
    }).catch(() => { if (alive) setState('error') })
    return () => { alive = false }
  },[detailId])
  const sorted = useMemo(() => sortEvents(events, today), [events, today])
  return {events:sorted,state,today}
}

export function listEvents(): Promise<CalendarEvent[]>
export function listEvents(published: true): Promise<EventItem[]>
export async function listEvents(published = false): Promise<EventItem[]> {
  const rows: EventItem[] = []
  for (let offset=0; ; offset+=200) {
    const table = requireSupabase().from('calendar_events')
    const query = published
      ? table.select(isEnglish() ? 'id,title,description,date,time,location,image,registration_url,en' : 'id,title,description,date,time,location,image,registration_url').eq('published',true)
      : table.select('*')
    const {data,error} = await query.order('id').range(offset,offset+199)
    if (error) throw new Error('Impossibile caricare gli eventi.')
    const batch = data as CalendarEvent[]
    rows.push(...(published && isEnglish() ? batch.map(englishEvent) : batch))
    if (data.length < 200) break
  }
  return sortEvents(rows)
}
export async function saveEvent(form: EventInput, original?: CalendarEvent) {
  const table = requireSupabase().from('calendar_events')
  const query = original ? table.update(form).eq('id',original.id).eq('version',original.version) : table.insert(form)
  const {data,error} = await query.select('*').maybeSingle()
  if (error) throw new Error('Verifica i campi, la data e il link Eventbrite.')
  if (!data) throw new Error('L’evento è cambiato in un’altra sessione. Riaprilo prima di salvare.')
  return data as CalendarEvent
}
export async function deleteEvent(row: CalendarEvent) {
  const {data,error} = await requireSupabase().from('calendar_events').delete().eq('id',row.id).eq('version',row.version).select('id').maybeSingle()
  if (error || !data) throw new Error('Eliminazione non riuscita. Ricarica l’elenco e riprova.')
}
