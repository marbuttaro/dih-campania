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

it('keeps funding body and type URL values stable after switching from Italian to English', async () => {
  const { filtraBandi, fundingFilterOptions, FILTRI_VUOTI } = await import('../src/pages/bandi/bandiUtils')
  const grant = {id:'call',titolo:'Innovation',ente:'Campania Region',tipologia:'Grant',
    originalFilters:{ente:'Regione Campania',tipologia:'Contributo'},livello:'Regionale' as const,
    modalita:'sportello' as const,ambiti:[],destinatari:[],abstract:['Funding for businesses.']}
  expect(fundingFilterOptions([grant],'ente')).toEqual([{value:'Regione Campania',label:'Campania Region'}])
  expect(filtraBandi([grant],{...FILTRI_VUOTI,ente:'Regione Campania',tipologia:'Contributo'},new Date())).toEqual([grant])
})
