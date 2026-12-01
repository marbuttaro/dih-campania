export type EventItem = {
  id: string
  /** ISO date, YYYY-MM-DD; YYYY-MM when only the month is known */
  date: string
  time?: string
  title: string
  description: string
  location?: string
  image: string
  registration_url?: string
}

/** Evento con il solo mese (data del giorno ancora da definire) */
export const isMonthOnly = (e: Pick<EventItem, 'date'>) => e.date.length === 7

// Per l'ordinamento un evento "solo mese" vale come fine mese
const sortKey = (e: Pick<EventItem, 'date'>) => (isMonthOnly(e) ? `${e.date}-31` : e.date)

/** Prima i prossimi eventi (dal più vicino), poi quelli passati (dal più recente) */
export function sortEvents<T extends Pick<EventItem, 'date'>>(events: T[]) {
  const today = toIso(new Date())
  const upcoming = events.filter((e) => sortKey(e) >= today).sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
  const past = events.filter((e) => sortKey(e) < today).sort((a, b) => sortKey(b).localeCompare(sortKey(a)))
  return [...upcoming, ...past]
}

export const MONTHS = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre']
const MONTHS_SHORT = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']
const WEEKDAYS = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato']

// Dates are parsed as local days so they never shift with the timezone
export const parseDate = (iso: string) => {
  const [y, m, d = 1] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const monthShort = (d: Date) => MONTHS_SHORT[d.getMonth()]

/** "Lunedì 26/10" */
export const dayLabel = (d: Date) => `${WEEKDAYS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`

/** "26/10/2026" */
export const fullDate = (d: Date) => `${d.getDate()}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
