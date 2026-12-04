import { siteLocale } from '../../lib/language'
import { copy } from '../../i18n/copy'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'
import { cn } from '@/lib/utils'
import { GLOSSARY, type GlossaryTerm } from './glossaryData'

const LETTERS = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']

// Accent- and case-insensitive, so "realta" also finds "Realtà"
const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const letterOf = (term: string) => {
  const first = normalize(term).charAt(0).toUpperCase()
  return /[A-Z]/.test(first) ? first : '#'
}

const SORTED_TERMS = GLOSSARY.filter(t => !t.hidden).sort((a, b) => a.term.localeCompare(b.term, siteLocale(), { sensitivity: 'base' }))
const AVAILABLE_LETTERS = new Set(SORTED_TERMS.map((item) => letterOf(item.term)))

function TermRow({ item }: { item: GlossaryTerm }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] gap-2 md:gap-12 items-center border-b border-brand-light-blue/70 py-6 md:py-7">
      <dt className="text-[26px] sm:text-[32px] lg:text-[34px] font-light text-brand-navy leading-tight tracking-tight">
        {item.term}
      </dt>
      <dd className="text-sm sm:text-base text-brand-dark-navy/75 leading-relaxed">{item.definition}</dd>
    </div>
  )
}

/** Da telefono: le lettere stanno in un menu a tendina invece che in riga */
function LetterDropdown({ letter, onChange }: { letter: string | null; onChange: (letter: string | null) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const pick = (value: string | null) => {
    onChange(value)
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative sm:hidden">
      <span className="block text-white/85 text-[15px] mb-3">{copy("filtra per lettera:", "filter by letter:")}</span>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="glossario-lettere"
        className="w-full flex items-center justify-between rounded-[12px] bg-white/5 border border-white/40 text-white px-4 py-2.5 text-sm focus:outline-none focus:border-brand-light-blue focus:ring-1 focus:ring-brand-light-blue cursor-pointer"
      >
        {letter ? copy(`Lettera ${letter}`, `Letter ${letter}`) : copy('Vedi tutto', "View all")}
        <ChevronDown className={cn('size-5 text-white/70 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div
          id="glossario-lettere"
          className="absolute left-0 right-0 top-full mt-2 z-30 rounded-[20px] bg-brand-navy border border-white/25 p-3 shadow-[0_20px_40px_rgba(0,25,51,0.4)]"
        >
          <div className="grid grid-cols-7 gap-1.5">
            {LETTERS.map((item) => {
              const available = AVAILABLE_LETTERS.has(item)
              const active = letter === item
              return (
                <button
                  key={item}
                  type="button"
                  disabled={!available}
                  aria-pressed={active}
                  aria-label={item === '#' ? copy('Termini che iniziano con un numero o simbolo', "Terms starting with a number or symbol") : copy(`Lettera ${item}`, `Letter ${item}`)}
                  onClick={() => pick(item)}
                  className={cn(
                    'h-10 rounded-md text-[17px] font-medium transition-colors',
                    active
                      ? 'bg-brand-light-blue text-brand-dark-navy'
                      : available
                        ? 'text-white bg-white/5 active:bg-white/15'
                        : 'text-white/25',
                  )}
                >
                  {item}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={() => pick(null)}
            aria-pressed={!letter}
            className={cn(
              'w-full mt-2 rounded-md py-2 text-sm font-medium transition-colors',
              !letter ? 'bg-brand-light-blue text-brand-dark-navy' : 'text-white bg-white/5',
            )}
          >
            {copy("Vedi tutto", "View all")}
          </button>
        </div>
      )}
    </div>
  )
}

export function GlossarioPage() {
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState<string | null>(null)

  const groups = useMemo(() => {
    const needle = normalize(query.trim())
    const matches = SORTED_TERMS.filter(
      (item) =>
        (!letter || letterOf(item.term) === letter) &&
        (!needle || normalize(item.term).includes(needle) || normalize(item.definition).includes(needle)),
    )
    const byLetter = new Map<string, GlossaryTerm[]>()
    for (const item of matches) {
      const key = letterOf(item.term)
      byLetter.set(key, [...(byLetter.get(key) ?? []), item])
    }
    return [...byLetter.entries()]
  }, [query, letter])

  const total = groups.reduce((sum, [, items]) => sum + items.length, 0)
  const filtered = Boolean(query.trim() || letter)

  return (
    <>
      <Navbar />

      <main className="flex-grow relative bg-brand-surface">
        {/* Hero: blue gradient with rounded bottom, the search panel overlaps its lower edge */}
        <section
          className="relative w-full pt-36 sm:pt-44 pb-32 sm:pb-36 rounded-b-[32px] sm:rounded-b-[40px] overflow-hidden"
          style={{
            background:
              // Stessi bagliori di prima, ottenuti solo con i colori della palette (navy schiarito col celeste)
              'radial-gradient(ellipse 70% 90% at 0% 60%, color-mix(in srgb, #013167 55%, #8ebef7) 0%, transparent 70%), radial-gradient(ellipse 60% 70% at 100% 0%, color-mix(in srgb, #013167 60%, #8ebef7) 0%, transparent 70%), linear-gradient(180deg, #013167 0%, #001933 100%)',
          }}
        >
          <div className="container-page grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 lg:gap-14 items-center">
            {/* Hero corta (come Innova.co e Bandi): titolo 44 e testo 18 da computer */}
            <h1 className="text-[36px] lg:text-[44px] font-light text-brand-light-blue leading-[1.15] tracking-tight text-balance">
              Digital Hub:<br className="max-lg:hidden" />{copy(" Guida Pratica ai Termini", " A practical guide to")}<br className="max-lg:hidden" />{copy(" dell'Innovazione", " innovation terminology")}</h1>
            <p className="text-base lg:text-lg text-white/75 leading-relaxed lg:max-w-[440px] lg:justify-self-end">
              {copy("Il mondo della digitalizzazione può sembrare un labirinto di termini complessi. Per questo abbiamo creato questa guida: uno spazio dove la tecnologia parla la tua lingua. Scopri il significato dei termini più importanti e inizia a sentirti a casa nel mondo dell'innovazione.", "Digital technology comes with its own vocabulary. This guide explains the main terms in plain language so you can explore innovation with confidence.")}
            </p>
          </div>
        </section>

        <div className="container-page relative z-20 -mt-20 sm:-mt-16">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-6 lg:gap-12 items-end rounded-[20px] bg-brand-navy shadow-[0_20px_50px_rgba(0,25,51,0.25)] px-6 py-6 sm:px-10 sm:py-8">
            <label className="block">
              <span className="block text-white/85 text-[15px] mb-3">{copy("cerca per parola chiave:", "search by keyword:")}</span>
              <span className="relative block">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={copy("Es. cloud, malware, BIM…", "e.g. cloud, malware, BIM…")}
                  className="w-full rounded-[12px] bg-white/5 border border-white/40 text-white placeholder-white/35 pl-4 pr-11 py-2.5 text-sm focus:outline-none focus:border-brand-light-blue focus:ring-1 focus:ring-brand-light-blue [&::-webkit-search-cancel-button]:hidden"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={copy("Cancella ricerca", "Clear search")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white cursor-pointer"
                  >
                    <X className="size-5" />
                  </button>
                ) : (
                  <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 size-5 text-white/70 pointer-events-none" />
                )}
              </span>
            </label>

            <LetterDropdown letter={letter} onChange={setLetter} />

            <div className="max-sm:hidden">
              <div className="flex items-baseline gap-3 mb-3">
                <button
                  type="button"
                  onClick={() => setLetter(null)}
                  aria-pressed={!letter}
                  className={cn(
                    'text-[15px] cursor-pointer transition-colors',
                    letter ? 'text-white/85 hover:text-brand-light-blue underline underline-offset-4' : 'text-white/85',
                  )}
                >
                  {copy("vedi tutti:", "view all:")}
                </button>
              </div>
              <nav aria-label={copy("Filtra per lettera", "Filter by letter")} className="flex flex-wrap xl:flex-nowrap xl:justify-between gap-x-1 gap-y-1 xl:gap-0">
                {LETTERS.map((item) => {
                  const available = AVAILABLE_LETTERS.has(item)
                  const active = letter === item
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={!available}
                      aria-pressed={active}
                      aria-label={item === '#' ? copy('Termini che iniziano con un numero o simbolo', "Terms starting with a number or symbol") : copy(`Lettera ${item}`, `Letter ${item}`)}
                      onClick={() => setLetter(active ? null : item)}
                      className={cn(
                        'min-w-[22px] xl:min-w-[20px] h-8 px-1 xl:px-0.5 rounded-md text-[17px] xl:text-[16px] font-medium transition-colors',
                        active
                          ? 'bg-brand-light-blue text-brand-dark-navy'
                          : available
                            ? 'text-white hover:text-brand-light-blue cursor-pointer'
                            : 'text-white/25 cursor-default',
                      )}
                    >
                      {item}
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>
        </div>

        <div className="container-page relative z-10 pt-16 sm:pt-20 pb-24 sm:pb-32">
          <p className="sr-only" role="status">
            {total}{copy(" termini trovati", " terms found")}</p>
          {filtered && (
            <p className="text-sm text-brand-dark-navy/60 mb-4">
              {total === 1 ? copy('1 termine trovato', "1 term found") : copy(`${total} termini trovati`, `${total} terms found`)}
            </p>
          )}

          {total === 0 ? (
            <div className="border-y border-brand-light-blue/70 py-10 text-brand-dark-navy/75">
              {copy("Nessun termine corrisponde alla ricerca.", "No terms match your search.")}{' '}
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setLetter(null)
                }}
                className="underline underline-offset-4 text-brand-navy cursor-pointer"
              >
                {copy("Mostra tutti i termini", "Show all terms")}
              </button>
            </div>
          ) : (
            groups.map(([key, items]) => (
              <section key={key} aria-labelledby={`lettera-${key}`} className="mb-10 last:mb-0">
                <h2
                  id={`lettera-${key}`}
                  className="text-[13px] font-semibold tracking-[0.2em] text-brand-navy/70 border-b border-brand-light-blue/70 pb-3"
                >
                  {key}
                </h2>
                <dl>
                  {items.map((item) => (
                    <TermRow key={item.term} item={item} />
                  ))}
                </dl>
              </section>
            ))
          )}
        </div>
      </main>

      <Footer />
    </>
  )
}
