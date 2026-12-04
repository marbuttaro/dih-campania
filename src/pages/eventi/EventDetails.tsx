import { copy } from '../../i18n/copy'
import { EventAction } from './EventAction'
import { MONTHS, eventIsPast, fullDate, isMonthOnly, parseDate, type EventItem } from './eventsData'

export function EventDetails({ event, today }: { event: EventItem; today: string }) {
  const date = parseDate(event.date)
  const past = eventIsPast(event, today)
  const dateLabel = isMonthOnly(event) ? MONTHS[date.getMonth()] + ' ' + date.getFullYear() : fullDate(date)
  return <article className="mx-auto max-w-3xl space-y-6 text-brand-dark-navy">
    <a className="inline-block text-sm font-semibold underline" href="/eventi">{copy("Tutti gli eventi", "All events")}</a>
    {past && <p className="text-sm font-semibold text-brand-navy">{copy("Evento passato", "Past event")}</p>}
    <h1 className="text-3xl sm:text-5xl font-light text-brand-navy">{event.title}</h1>
    <p>{[dateLabel, event.time, event.location].filter(Boolean).join(' · ')}</p>
    <img className="w-full max-h-96 object-cover rounded-2xl" src={event.image} alt="" />
    {event.description && <p className="whitespace-pre-line">{event.description}</p>}
    {!past && <EventAction event={event} today={today} />}
    {past && event.report && <section><h2 className="text-2xl mb-3">{copy("Com’è andata", "Event recap")}</h2><p className="whitespace-pre-wrap break-words">{event.report}</p></section>}
    {past && !!event.photos?.length && <section><h2 className="text-2xl mb-4">{copy("Foto dell’evento", "Event photos")}</h2>
      <div className="grid gap-5 sm:grid-cols-2">{event.photos.map(photo => <figure key={photo.url}>
        <a href={photo.url} aria-label={copy('Apri foto: ', 'Open photo: ') + (photo.caption || event.title)} target="_blank" rel="noopener noreferrer">
          <img className="w-full rounded-lg" loading="lazy" src={photo.url} alt={photo.caption || ''} />
        </a>
        {photo.caption && <figcaption className="mt-2 text-sm">{photo.caption}</figcaption>}
      </figure>)}</div>
    </section>}
  </article>
}
