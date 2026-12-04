import { expect, it } from 'vitest'
import { englishGrant, englishEvent } from '../src/lib/translations'

it('respects revised English paragraph boundaries and retains the current funding source links', () => {
  const grant = { titolo:'Originale', ente:'Regione', livello:'Regionale' as const, modalita:'sportello' as const, ambiti:[],destinatari:[],
    abstract:['Uno','Due'],pubblicazioni:[{wpId:2,slug:'fonte-aggiornata',data:'2027-01-21',titolo:'Fonte'}] }
  const en = {scheda:{abstract:['English summary in one paragraph.'],pubblicazioni:[{wpId:2,slug:'vecchia-fonte',data:'2020-05-01',titolo:'Source'}]}}
  const result = englishGrant(grant,en)
  expect(result.abstract).toEqual(['English summary in one paragraph.'])
  expect(result.pubblicazioni).toEqual([{...grant.pubblicazioni[0],titolo:'Source'}])
  expect(englishGrant(grant,{scheda:{abstract:[]}}).abstract).toEqual(grant.abstract)
})

it('matches translated captions to the current gallery after reordering or removal', () => {
  const event = { title:'Incontro', photos:[{url:'/b.jpg',caption:'Gruppo'},{url:'/c.jpg',caption:'Tavolo'}],
    en:{title:'Meeting',photos:[{url:'/a.jpg',caption:'Speakers'},{url:'/b.jpg',caption:'Group'}]} }
  expect(englishEvent(event)).toMatchObject({title:'Meeting',photos:[{url:'/b.jpg',caption:'Group'},{url:'/c.jpg',caption:'Tavolo'}]})
})
