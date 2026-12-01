import { useEffect, useState } from 'react'
import { requireSupabase } from './supabase'
import { sortEvents, type EventItem } from '../pages/eventi/eventsData'

export type CalendarEvent = EventItem & { published: boolean; version: number }
export type EventInput = Omit<CalendarEvent, 'id' | 'version'>
export function usePublicEvents() {
  const [events,setEvents] = useState<CalendarEvent[]>([])
  const [state,setState] = useState<'loading'|'ready'|'error'>('loading')
  useEffect(() => {
    let alive = true
    listEvents(true).then(rows => {
      if (alive) { setEvents(rows); setState('ready') }
    }).catch(() => { if (alive) setState('error') })
    return () => { alive = false }
  },[])
  return {events,state}
}

export async function listEvents(published = false) {
  const rows: CalendarEvent[] = []
  for (let offset=0; ; offset+=200) {
    let query = requireSupabase().from('calendar_events').select('*').order('id')
    if (published) query = query.eq('published',true)
    const {data,error} = await query.range(offset,offset+199)
    if (error) throw new Error('Impossibile caricare gli eventi.')
    rows.push(...data as CalendarEvent[])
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
