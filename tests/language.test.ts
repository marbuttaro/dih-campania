// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  document.body.replaceChildren()
  localStorage.clear()
  history.replaceState(null, '', '/')
  vi.resetModules()
})

it('preserves the current filter and fragment when switching language', async () => {
  history.replaceState(null,'','/bandi?tipo=regionale&lang=en#catalogo')
  const {language, languageUrl} = await import('../src/lib/language')
  expect(language).toBe('en')
  expect(languageUrl(location.href,'it')).toBe('/bandi?tipo=regionale&lang=it#catalogo')
  expect(localStorage.getItem('campania-dih.language')).toBe('en')
  history.replaceState(null,'','/servizi')
  vi.resetModules()
  expect((await import('../src/lib/language')).language).toBe('en')
  expect(location.search).toBe('?lang=en')
})

it('localises navigable links including dynamically inserted articles, preserving downloads and explicit language choices', async () => {
  history.replaceState(null,'','/news?lang=en')
  const {maintainPublicLanguage} = await import('../src/lib/language')
  const samples = ['/bandi?q=energia#risultati','/news?lang=it','/assets/note.pdf','https://example.org','/api/infosfera','/admin','http://[','#indice']
  const add = (href:string) => {
    const link=document.createElement('a')
    link.setAttribute('href',href)
    document.body.append(link)
    return link
  }
  const links=samples.map(add)
  const stop=maintainPublicLanguage()
  try {
    expect(links.map(a=>a.getAttribute('href'))).toEqual(['/bandi?q=energia&lang=en#risultati',...samples.slice(1)])
    const dynamic=add('/news/archivio')
    await vi.waitFor(()=>expect(dynamic.search).toBe('?lang=en'))
  } finally { stop() }
})

it('keeps Italian as the default and keeps the newsroom on Italian even for an English visitor', async () => {
  expect((await import('../src/lib/language')).language).toBe('it')
  vi.resetModules()
  localStorage.setItem('campania-dih.language','en')
  history.replaceState(null,'','/admin?lang=en')
  expect((await import('../src/lib/language')).language).toBe('it')
})
