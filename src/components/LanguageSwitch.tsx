import { useEffect } from 'react'
import { language, languageUrl, maintainPublicLanguage } from '../lib/language'

export function LanguageSwitch({ className = '' }: { className?: string }) {
  useEffect(() => {
    const stop = maintainPublicLanguage()
    const alternatives = (['it','en'] as const).map(value => {
      const link = document.createElement('link')
      link.rel = 'alternate'
      link.hreflang = value
      link.href = languageUrl(location.href, value).split('#')[0]
      document.head.append(link)
      return link
    })
    return () => { stop(); alternatives.forEach(link => link.remove()) }
  }, [])
  return <div aria-label={language === 'en' ? 'Language' : 'Lingua'} role="group"
    className={'inline-flex shrink-0 items-center rounded-full border border-white/40 p-0.5 text-xs font-semibold ' + className}>
    {(['it','en'] as const).map(value =>
      <a key={value} href={languageUrl(location.href,value)} hrefLang={value} lang={value}
        onClick={e => { e.currentTarget.href = languageUrl(location.href,value) }}
        aria-current={language === value ? 'true' : undefined} aria-label={value === 'it' ? 'Italiano' : 'English'}
        className={'px-2 py-1.5 rounded-full focus-visible:outline-2 ' + (language === value ? 'bg-white text-[#013167]' : 'text-white hover:underline')}>
        {value.toUpperCase()}
      </a>)}
  </div>
}
