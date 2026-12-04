import { copy } from '../../i18n/copy'
import { usePublicEvents } from '@/lib/calendar'
import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ExternalLink, LayoutGrid, List } from 'lucide-react'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'
import { cn } from '@/lib/utils'
import { LearningByDihBanner } from './LearningByDihBanner'
import { EventAction } from './EventAction'
import { EventDetails } from './EventDetails'
import { EventGalleries } from './EventGalleries'
import {
  MOSTRA_APPUNTAMENTI_NETWORK,
  NETWORK_EVENTS,
  NETWORK_EVENTS_ESEMPIO,
  type NetworkEventItem,
} from './networkEventsData'
import { MONTHS, eventIsPast, fullDate, isMonthOnly, monthShort, parseDate, sortEvents, toIso, type EventItem } from './eventsData'

const PAGE_SIZE = 6
const WEEKDAYS_SHORT = [copy('Lu', "Mo"), copy('Ma', "Tu"), copy('Me', "We"), copy('Gi', "Th"), copy('Ve', "Fr"), 'Sa', copy('Do', "Su")]
const font = { fontFamily: 'Montserrat, sans-serif' }

type View = 'grid' | 'list'

// Vertical (day over month) in the top-right corner, or a compact horizontal pill in the top-left
function DateBadge({ event, horizontal = false }: { event: Pick<EventItem, 'date'>; horizontal?: boolean }) {
  const date = parseDate(event.date)
  const monthOnly = isMonthOnly(event)
  return (
    <div
      className={cn(
        'absolute top-3 flex items-center justify-center bg-brand-navy/30 backdrop-blur-[8px] border border-white/25 leading-none',
        horizontal
          ? 'left-3 flex-row items-baseline gap-1.5 rounded-[10px] px-3 py-2 [&>span:first-child]:text-[24px] [&>span:last-child]:text-[18px]'
          : 'right-3 flex-col gap-0.5 rounded-[14px] w-[60px] h-[90px] [&>span:first-child]:text-[34px] [&>span:last-child]:text-[24px]',
      )}
      style={font}
    >
      {monthOnly ? (
        <span className="font-semibold text-[#DEEAEE] lowercase">{monthShort(date)}</span>
      ) : (
        <>
          <span className="font-semibold text-[#8EBEF7]">{date.getDate()}</span>
          <span className="font-semibold text-[#DEEAEE] lowercase">{monthShort(date)}</span>
        </>
      )}
    </div>
  )
}

// Sotto il titolo: la location (il giorno è già nel badge sulla foto), con l'orario se c'è
function EventMeta({ event }: { event: Pick<EventItem, 'location' | 'time' | 'description'> }) {
  const where = [event.location, event.time && copy(`ore ${event.time}`, `at ${event.time}`)].filter(Boolean).join(' | ')
  return (
    <>
      {where && <p className="text-xs font-medium text-[#013167] mt-1">{where}</p>}
      <p className="text-[13px] font-light text-brand-dark-navy leading-snug mt-3">{event.description}</p>
    </>
  )
}

type EventProps = { event: EventItem; today: string }

function EventCard({ event, today }: EventProps) {
  return (
    <article className="flex flex-col rounded-[20px] overflow-hidden bg-[#E3EAEC] shadow-[-6px_-6px_16px_rgba(255,255,255,0.9),8px_8px_24px_rgba(164,177,188,0.55)]">
      <div className="relative h-[150px] sm:h-[130px]">
        <img src={event.image} alt="" className="w-full h-full object-cover" />
        <DateBadge event={event} />
      </div>
      <div className="flex flex-col flex-1 px-6 pt-5 pb-4">
        <h3 className="text-[22px] font-normal text-[#001933] leading-[1.05]">{event.title}</h3>
        <EventMeta event={event} />
        <div className="flex justify-end mt-auto pt-4"><EventAction event={event} today={today} /></div>
      </div>
    </article>
  )
}

// Riga orizzontale: foto quadrata a sinistra, a destra le informazioni essenziali e in basso "Partecipa".
// Altezza fissa così tutte le righe sono allineate; titoli e descrizioni lunghe vengono troncati.
function EventRow({ event, today }: EventProps) {
  const where = [event.location, event.time && copy(`ore ${event.time}`, `at ${event.time}`)].filter(Boolean).join(' | ')
  return (
    <article className="flex h-[136px] sm:h-[160px] rounded-[20px] overflow-hidden bg-[#E3EAEC] shadow-[-6px_-6px_16px_rgba(255,255,255,0.9),8px_8px_24px_rgba(164,177,188,0.55)]">
      <div className="relative h-full aspect-square shrink-0">
        <img src={event.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <DateBadge event={event} horizontal />
      </div>
      <div className="flex flex-col flex-1 min-w-0 px-4 py-3 sm:px-6 sm:py-4">
        <h3 className="text-[18px] sm:text-[22px] font-normal text-[#001933] leading-[1.1] line-clamp-2">{event.title}</h3>
        {where && <p className="text-xs font-medium text-[#013167] mt-1 truncate">{where}</p>}
        <p className="hidden sm:block text-[13px] font-light text-brand-dark-navy leading-snug mt-2 line-clamp-1">{event.description}</p>
        <div className="flex justify-end mt-auto"><EventAction event={event} today={today} /></div>
      </div>
    </article>
  )
}

// Pulsante verso il sito dell'ente organizzatore (appuntamenti del network)
function OrganizerButton({ event }: { event: NetworkEventItem }) {
  return (
    <a
      href={event.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={copy(`Vai al sito di ${event.organizer} (si apre in una nuova scheda)`, `Visit the website of ${event.organizer} (opens in a new tab)`)}
      className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#E3EAEC] px-3 py-1.5 text-[15px] font-semibold text-[#001933] shadow-[-4px_-4px_10px_rgba(255,255,255,0.9),5px_5px_12px_rgba(164,177,188,0.55)] transition-colors hover:text-brand-navy"
    >
      {copy("Vai al sito", "Visit website")}
      <ExternalLink className="size-4" strokeWidth={2} />
    </a>
  )
}

// Stessa card degli eventi DIH, con l'organizzatore sotto il titolo e il link al suo sito
function NetworkEventCard({ event }: { event: NetworkEventItem }) {
  return (
    <article className="flex flex-col rounded-[20px] overflow-hidden bg-[#E3EAEC] shadow-[-6px_-6px_16px_rgba(255,255,255,0.9),8px_8px_24px_rgba(164,177,188,0.55)]">
      <div className="relative h-[150px] sm:h-[130px]">
        <img src={event.image} alt="" className="w-full h-full object-cover" />
        <DateBadge event={event} />
      </div>
      <div className="flex flex-col flex-1 px-6 pt-5 pb-4">
        <h3 className="text-[22px] font-normal text-[#001933] leading-[1.05]">{event.title}</h3>
        <p className="text-xs font-semibold text-[#013167] mt-2">{copy("Organizzato da ", "Organised by ")}{event.organizer}</p>
        <EventMeta event={event} />
        <div className="flex justify-end mt-auto pt-4">
          <OrganizerButton event={event} />
        </div>
      </div>
    </article>
  )
}

// In locale si può vedere la sezione con contenuti di esempio aprendo /eventi?anteprima=network
function networkEventsToShow(): NetworkEventItem[] {
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('anteprima') === 'network') {
    return NETWORK_EVENTS.length > 0 ? NETWORK_EVENTS : NETWORK_EVENTS_ESEMPIO
  }
  return MOSTRA_APPUNTAMENTI_NETWORK ? NETWORK_EVENTS : []
}

function NetworkEvents() {
  const events = useMemo(() => sortEvents(networkEventsToShow()), [])
  if (events.length === 0) return null

  return (
    <section aria-labelledby="appuntamenti-network" className="mt-24 lg:mt-32">
      <h2 id="appuntamenti-network" className="text-[34px] lg:text-[44px] font-light text-brand-navy leading-tight" style={font}>
        {copy("Appuntamenti del network", "Events in our network")}
      </h2>
      <p className="mt-3 mb-10 max-w-[720px] text-[15px] text-brand-dark-navy/75 leading-relaxed" style={font}>
        {copy("Eventi organizzati da partner e realtà del territorio a cui partecipa il Campania DIH, sui temi dell’innovazione e della trasformazione digitale. Iscrizioni e dettagli sul sito di ciascun organizzatore.", "Campania DIH takes part in events on innovation and digital transformation organised by partners and local organisations. Visit the organiser’s website for details and registration.")}
      </p>
      <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={font}>
        {events.map((event) => (
          <NetworkEventCard key={event.id} event={event} />
        ))}
      </div>
    </section>
  )
}

function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  const arrow =
    'flex items-center justify-center size-9 rounded-[12px] bg-brand-ice text-brand-light-blue shadow-[-4px_-4px_10px_rgba(255,255,255,0.9),5px_5px_12px_rgba(164,177,188,0.5)] disabled:opacity-40 disabled:shadow-none transition-opacity'
  return (
    <nav aria-label={copy("Pagine eventi", "Event pages")} className="flex items-center gap-4 mt-12" style={font}>
      <button type="button" className={arrow} disabled={page === 0} onClick={() => onChange(page - 1)} aria-label={copy("Pagina precedente", "Previous page")}>
        <ArrowLeft className="size-4" />
      </button>
      {Array.from({ length: pages }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i)}
          aria-current={i === page ? 'page' : undefined}
          className={cn('text-[20px] px-1', i === page ? 'text-[#8EBEF7]' : 'text-[#013167] hover:text-brand-light-blue')}
        >
          {i + 1}
        </button>
      ))}
      <button type="button" className={arrow} disabled={page === pages - 1} onClick={() => onChange(page + 1)} aria-label={copy("Pagina successiva", "Next page")}>
        <ArrowRight className="size-4" />
      </button>
    </nav>
  )
}

// Opens on the month of the next upcoming event, or of the latest event if they are all past
function initialMonth(events: EventItem[]) {
  const first = events[0] ? parseDate(events[0].date) : new Date()
  return new Date(first.getFullYear(), first.getMonth(), 1)
}

function EventsCalendar({ events, today }: { events: EventItem[]; today: string }) {
  const [month, setMonth] = useState(() => initialMonth(events))
  const [selected, setSelected] = useState<string | null>(null)

  const byDay = useMemo(() => {
    const map = new Map<string, EventItem[]>()
    events.forEach((e) => map.set(e.date, [...(map.get(e.date) ?? []), e]))
    return map
  }, [events])

  const year = month.getFullYear()
  const m = month.getMonth()
  const leadingBlanks = (new Date(year, m, 1).getDay() + 6) % 7 // weeks start on Monday
  const daysInMonth = new Date(year, m + 1, 0).getDate()
  const cells = [...Array(leadingBlanks).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  const selectedEvents = selected ? byDay.get(selected) ?? [] : []
  const monthIso = toIso(month).slice(0, 7)
  const undatedEvents = events.filter((e) => isMonthOnly(e) && e.date === monthIso)

  const shiftMonth = (delta: number) => setMonth(new Date(year, m + delta, 1))

  return (
    <div className="rounded-[20px] bg-brand-ice/60 shadow-[-6px_-6px_16px_rgba(255,255,255,0.9),8px_8px_24px_rgba(164,177,188,0.5)] px-6 sm:px-9 py-8" style={font}>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm font-semibold text-[#001933]">
          {MONTHS[m]} {year}
        </p>
        <div className="flex gap-1 text-[#001933]">
          <button type="button" onClick={() => shiftMonth(-1)} aria-label={copy("Mese precedente", "Previous month")} className="p-0.5 hover:text-brand-light-blue">
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" onClick={() => shiftMonth(1)} aria-label={copy("Mese successivo", "Next month")} className="p-0.5 hover:text-brand-light-blue">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1.5 text-center text-sm">
        {WEEKDAYS_SHORT.map((d) => (
          <span key={d} className="pb-2 text-[#001933]">
            {d}
          </span>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <span key={`blank-${i}`} />
          const iso = toIso(new Date(year, m, day))
          const hasEvents = byDay.has(iso)
          const isSelected = iso === selected
          return (
            <span key={iso} className="flex justify-center">
              {hasEvents ? (
                <button
                  type="button"
                  onClick={() => setSelected(isSelected ? null : iso)}
                  aria-pressed={isSelected}
                  aria-label={`${day} ${MONTHS[m]}: ${byDay.get(iso)!.map((e) => e.title).join(', ')}`}
                  className={cn(
                    'size-8 rounded-full font-medium transition-colors',
                    isSelected ? 'bg-[#013167] text-white' : 'bg-[#8EBEF7]/45 text-[#013167] hover:bg-[#8EBEF7]/70',
                  )}
                >
                  {day}
                </button>
              ) : (
                <span className="flex items-center justify-center size-8 text-brand-dark-navy/55">{day}</span>
              )}
            </span>
          )
        })}
      </div>

      {undatedEvents.length > 0 && (
        <div className="mt-5 text-xs text-[#001933] leading-snug">
          <p className="font-semibold">{MONTHS[m]} {year}{copy(" · giorno non indicato", " · day to be confirmed")}</p>
          <ul className="mt-1 space-y-1">
            {undatedEvents.map((e) => (
              <li key={e.id}>
                {e.title}
                {e.location && ` – ${e.location}`} <EventAction event={e} today={today} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-brand-light-blue/50 min-h-[120px]">
        {selectedEvents.length === 0 ? (
          <p className="text-xs text-brand-dark-navy/55">{copy("Seleziona un giorno evidenziato per vedere l’evento.", "Select a highlighted day to see the event.")}</p>
        ) : (
          <ul className="space-y-6">
            {selectedEvents.map((event) => (
              <li key={event.id}>
                <p className="text-xs text-[#001933]">
                  {fullDate(parseDate(event.date))}
                  {event.time && ` | ${event.time}`}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#001933]">{event.title}</p>
                {event.location && <p className="mt-1 text-xs text-[#001933]">{event.location}</p>}
                <p className="mt-4 text-xs text-[#001933]">info:</p>
                <p className="mt-1 text-xs text-[#001933] leading-snug">{event.description}</p>
                <EventAction event={event} today={today} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export function EventsPage() {
  const detailId = new URLSearchParams(window.location.search).get('evento')
  const {events,state,today} = usePublicEvents(detailId)
  const detail = events.find(event => event.id === detailId)
  const [view, setView] = useState<View>('grid')
  const [page, setPage] = useState(0)
  const pages = Math.max(1, Math.ceil(events.length / PAGE_SIZE))
  const visible = events.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const changePage = (next: number) => {
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const viewButton = (value: View, label: string, Icon: typeof List) => (
    <button
      type="button"
      onClick={() => setView(value)}
      aria-pressed={view === value}
      aria-label={label}
      className={cn(
        'flex items-center justify-center size-10 rounded-[12px] border-2 border-brand-navy transition-colors',
        view === value ? 'bg-brand-navy text-brand-grey-blue' : 'bg-transparent text-brand-navy hover:bg-brand-navy/10',
      )}
    >
      <Icon className="size-6" strokeWidth={1.5} />
    </button>
  )

  return (
    <>
      <Navbar />

      <main
        className="flex-grow pt-32 sm:pt-40 relative bg-cover bg-top bg-no-repeat bg-brand-surface"
        style={{ backgroundImage: "url('/assets/sfondo.svg')" }}
      >
        <div className="absolute inset-0 bg-white/20 pointer-events-none" />

        <div className="container-page relative z-10 pb-24 lg:pb-32">
          {detailId !== null ? (
            state === 'loading' ? <p role="status">{copy("Caricamento evento…", "Loading event…")}</p> :
            detail ? <EventDetails event={detail} today={today} /> :
            <div><p role="alert">{state === 'error' ? copy('Impossibile caricare l’evento.', "Couldn’t load the event.") : copy('Evento non disponibile.', "Event unavailable.")}</p><a className="underline" href="/eventi">{copy("Tutti gli eventi", "All events")}</a></div>
          ) : <>
          <div className="mb-16 lg:mb-20">
            <LearningByDihBanner />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px] gap-12 lg:gap-14 xl:gap-20 items-start">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 mb-10">
                <h1 className="text-[34px] lg:text-[44px] font-light text-brand-navy leading-tight" style={font}>
                  {copy("Eventi", "Events")}
                </h1>
                <div className="flex gap-3 shrink-0">
                  {viewButton('grid', copy('Visualizza a griglia', "Grid view"), LayoutGrid)}
                  {viewButton('list', copy('Visualizza a elenco', "List view"), List)}
                </div>
              </div>

              <div
                className={cn('grid gap-8', view === 'grid' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1')}
                style={font}
              >
                {state === 'loading' && <p role="status">{copy("Caricamento eventi…", "Loading events…")}</p>}
                {state === 'error' && <p role="alert">{copy("Il calendario non è disponibile. Riprova tra poco.", "The calendar is unavailable. Please try again shortly.")}</p>}
                {state === 'ready' && !events.length && <p>{copy("Nessun evento in calendario.", "No events scheduled.")}</p>}
                {[false, true].map(past => {
                  const group = visible.filter(event => eventIsPast(event, today) === past)
                  if (!group.length) return null
                  return <section key={String(past)} className="col-span-full">
                    <h2 className="mb-5 text-2xl font-medium text-brand-navy">{past ? copy('Eventi passati', "Past events") : copy('Prossimi appuntamenti', "Upcoming events")}</h2>
                    <div className={cn('grid gap-8', view === 'grid' && 'sm:grid-cols-2')}>
                      {group.map(event => view === 'grid' ? <EventCard key={event.id} event={event} today={today} /> :
                        <EventRow key={event.id} event={event} today={today} />)}
                    </div>
                  </section>
                })}
              </div>

              {pages > 1 && <Pagination page={page} pages={pages} onChange={changePage} />}
            </div>

            <aside className="lg:mt-[90px]">
              {state === 'ready' && <EventsCalendar events={events} today={today} />}
            </aside>
          </div>

          <NetworkEvents />

          <EventGalleries />
          </>}
        </div>
      </main>

      <Footer />
    </>
  )
}
