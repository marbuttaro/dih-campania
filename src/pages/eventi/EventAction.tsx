import { copy } from '../../i18n/copy'
import { eventDetailsUrl, eventIsPast, type EventItem } from './eventsData'

export function EventAction({ event, today, className }: { event: EventItem; today: string; className?: string }) {
  const past = eventIsPast(event, today)
  if (!past && !event.registration_url) return null
  return <a className={className ?? 'inline-block rounded-lg bg-brand-navy px-3 py-1.5 text-sm font-semibold text-white'}
    href={past ? eventDetailsUrl(event.id) : event.registration_url}
    target={past ? undefined : '_blank'} rel={past ? undefined : 'noopener noreferrer'}>
    {past ? copy('Scopri di più', "Find out more") : copy('Prenota su Eventbrite', "Register on Eventbrite")}
  </a>
}
