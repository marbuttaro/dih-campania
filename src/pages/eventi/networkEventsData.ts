import type { EventItem } from './eventsData'

/** Appuntamento a cui il Campania DIH partecipa ma che è organizzato da un altro ente */
export type NetworkEventItem = Omit<EventItem, 'registration_url'> & {
  /** Nome dell'ente organizzatore, mostrato sotto il titolo */
  organizer: string
  /** Pagina dell'evento sul sito dell'organizzatore (si apre in una nuova scheda) */
  url: string
}

/**
 * Sezione "Appuntamenti del network" nella pagina Eventi.
 * Resta nascosta finché è false: rimetterla a true quando ci sono appuntamenti reali in NETWORK_EVENTS.
 */
export const MOSTRA_APPUNTAMENTI_NETWORK = false

// Stesso formato degli eventi del DIH (vedi eventsData.ts), più organizer e url
export const NETWORK_EVENTS: NetworkEventItem[] = []

/**
 * Solo per l'anteprima in locale (npm run dev), aprendo /eventi?anteprima=network:
 * contenuti di esempio per vedere l'impaginazione. Non finiscono mai nel sito pubblicato.
 */
export const NETWORK_EVENTS_ESEMPIO: NetworkEventItem[] = [
  {
    id: 'esempio-1',
    date: '2026-12-10',
    time: '09:30',
    title: 'Titolo dell’evento di esempio',
    description: 'Breve descrizione dell’appuntamento e del ruolo del Campania DIH.',
    location: 'Napoli',
    image: '/assets/events_bg.jpg',
    organizer: 'Ente organizzatore',
    url: 'https://example.com',
  },
  {
    id: 'esempio-2',
    date: '2027-01',
    title: 'Secondo evento di esempio con un titolo più lungo',
    description: 'Data del giorno ancora da definire: compare solo il mese.',
    location: 'Online',
    image: '/assets/events_2.jpg',
    organizer: 'Altro ente',
    url: 'https://example.com',
  },
]
