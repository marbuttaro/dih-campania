// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRomeDate } from '../src/lib/calendar'
import { EventAction } from '../src/pages/eventi/EventAction'
import { EventDetails } from '../src/pages/eventi/EventDetails'
import { eventIsPast, sortEvents, todayInRome } from '../src/pages/eventi/eventsData'

const event = {id:'incontro', title:'Incontro', date:'2026-03-29', image:'/assets/events_bg.jpg', description:'Presentazione', registration_url:'https://www.eventbrite.it/e/incontro-1234567',
  report:'Esiti del confronto', photos:[{url:'/assets/foto.jpg',caption:'Il laboratorio'}]}

afterEach(() => { cleanup(); vi.useRealTimers() })

describe('Ciclo pubblico degli eventi', () => {
  it.each([
    ['2026-03-29', '2026-03-29T21:59:59Z', false],
    ['2026-03-29', '2026-03-29T22:00:00Z', true],
    ['2026-10-25', '2026-10-25T22:59:59Z', false],
    ['2026-10-25', '2026-10-25T23:00:00Z', true],
    ['2028-02', '2028-02-29T22:59:59Z', false],
    ['2028-02', '2028-02-29T23:00:00Z', true],
  ] as const)('valuta %s a %s secondo la data italiana', (date, instant, past) => {
    expect(eventIsPast({date}, todayInRome(new Date(instant)))).toBe(past)
  })
  it('ordina i prossimi per data e i passati dal più recente, inclusi i mesi senza giorno', () => {
    const dates = ['2025-12','2026-01-03','2026-02','2026-01','2026-01-10']
    expect(sortEvents(dates.map(date=>({date})), '2026-01-10').map(e=>e.date)).toEqual(['2026-01-10','2026-01','2026-02','2026-01-03','2025-12'])
  })
  it('sostituisce la prenotazione a mezzanotte anche a pagina aperta', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-29T21:59:59.500Z'))
    function LiveAction() { return <EventAction event={event} today={useRomeDate()} /> }
    render(<LiveAction />)
    expect(screen.getByRole('link',{name:'Prenota su Eventbrite'}).getAttribute('href')).toBe(event.registration_url)
    act(() => vi.advanceTimersByTime(500))
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.getByRole('link',{name:'Scopri di più'}).getAttribute('href')).toBe('/eventi?evento=incontro')
  })
  it('consente di aprire anche una scheda storica senza prenotazione o resoconto', () => {
    const {rerender} = render(<EventAction event={{...event,registration_url:''}} today="2026-03-30" />)
    expect(screen.getByRole('link').textContent).toBe('Scopri di più')
    rerender(<EventDetails event={{...event,photos:[],report:''}} today="2026-03-30" />)
    expect(screen.getByText('Presentazione')).toBeTruthy()
    expect(screen.queryByText('Prenota su Eventbrite')).toBeNull()
  })
  it('mostra testo e foto soltanto nella scheda passata', () => {
    const {rerender} = render(<EventDetails event={event} today="2026-03-28" />)
    expect(screen.queryByText(event.report)).toBeNull()
    expect(screen.queryByText('Il laboratorio')).toBeNull()
    rerender(<EventDetails event={event} today="2026-03-30" />)
    expect(screen.getByText(event.report)).toBeTruthy()
    expect(screen.getByRole('img',{name:'Il laboratorio'}).getAttribute('src')).toBe(event.photos[0].url)
    expect(screen.queryByText('Prenota su Eventbrite')).toBeNull()
  })
})
