export type SiteLanguage = 'it' | 'en'
const preferenceKey = 'campania-dih.language'

function selectedLanguage(): SiteLanguage {
  if (typeof window === 'undefined' || /^\/admin(?:\.html)?\/?$/.test(location.pathname)) return 'it'
  const requested = new URLSearchParams(location.search).get('lang')
  if (requested === 'it' || requested === 'en') {
    try { localStorage.setItem(preferenceKey, requested) } catch { /* URL remains sufficient. */ }
    return requested
  }
  try { return localStorage.getItem(preferenceKey) === 'en' ? 'en' : 'it' } catch { return 'it' }
}

export const language = selectedLanguage()
export const isEnglish = () => language === 'en'
export const siteLocale = () => isEnglish() ? 'en-GB' : 'it-IT'

export function languageUrl(current: string, value: SiteLanguage) {
  const url = new URL(current, window.location.href)
  url.searchParams.set('lang', value)
  return url.pathname + url.search + url.hash
}

// Give copied links and new tabs the same language, including links inside imported news HTML.
export function maintainPublicLanguage() {
  if (!isEnglish()) return () => {}
  function updateLink(anchor: HTMLAnchorElement) {
    const raw = anchor.getAttribute('href')
    if (!raw || raw.startsWith('#') || anchor.hasAttribute('download')) return
    let url: URL
    try { url = new URL(anchor.href) } catch { return }
    if (url.origin !== location.origin || url.searchParams.has('lang') ||
        /^\/(?:admin|api|assets|storage|cms)(?:[/.]|$)/.test(url.pathname) ||
        /\.[a-z0-9]{2,6}$/i.test(url.pathname) && !url.pathname.endsWith('.html')) return
    anchor.setAttribute('href', languageUrl(url.href, 'en'))
  }
  function visit(node: Element) {
    if (node instanceof HTMLAnchorElement) updateLink(node)
    else node.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(updateLink)
  }
  visit(document.body)
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes' && record.target instanceof HTMLAnchorElement) updateLink(record.target)
      else for (const node of record.addedNodes) if (node instanceof Element) visit(node)
    }
  })
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']})
  function languageField(event: FormDataEvent) {
    const form = event.target
    if (form instanceof HTMLFormElement && form.method === 'get' && new URL(form.action).origin === location.origin)
      event.formData.set('lang','en')
  }
  document.addEventListener('formdata',languageField,true)
  return () => { observer.disconnect(); document.removeEventListener('formdata',languageField,true) }
}

if (typeof document !== 'undefined') {
  document.documentElement.lang = language
  if (isEnglish() && !new URLSearchParams(location.search).has('lang'))
    history.replaceState(history.state,'',languageUrl(location.href,'en'))
}
