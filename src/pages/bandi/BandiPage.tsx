import { isEnglish } from '../../lib/language'
import { englishGrant } from '../../lib/translations'
import { copy } from '../../i18n/copy'
import { listBandi, type BandoRecord } from '@/lib/bandi'
import { ConsulenzaDialog } from './ConsulenzaDialog'
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Plus, RotateCcw, Search } from 'lucide-react'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'
import { cn } from '@/lib/utils'
import {
  AMBITI,
  BANDI_DEMO,
  DESTINATARI,
  DOMANDE,
  LIVELLI,
  type AmbitoId,
  type Bando,
  type DestinatarioId,
  type Livello,
  type StatoFiltro,
} from './bandiData'
import {
  FILTRI_VUOTI,
  FASCE_BUDGET,
  type FasciaBudget,
  STATO_LABEL,
  filtraBandi,
  fundingFilterOptions,
  formatData,
  ordinaBandi,
  statoBando,
  testoScadenza,
  type Filtri,
  type Stato,
} from './bandiUtils'

const PER_PAGINA = 9
const Consultazione = createContext<(bando: Bando | null, trigger: HTMLElement) => void>(() => {})

// I bandi di esempio servono solo a vedere la struttura: in locale o con ?demo nell'URL
const DEMO = import.meta.env.DEV || new URLSearchParams(window.location.search).has('demo')
const levelLabels: Record<Livello, string> = {
  Regionale: copy('Regionale', 'Regional'),
  Nazionale: copy('Nazionale', 'National'),
  Europeo: copy('Europeo', 'European'),
  Internazionale: copy('Internazionale', 'International'),
}

const STATI_FILTRO: { value: StatoFiltro; label: string }[] = [
  { value: 'tutti', label: copy('Tutti', "All") },
  { value: 'attivi', label: copy('Aperti o in apertura', "Open or opening soon") },
  { value: 'aperti', label: copy('Aperti', "Open") },
  { value: 'in-scadenza', label: copy('In scadenza', "Closing soon") },
  { value: 'in-apertura', label: copy('In apertura', "Opening soon") },
  { value: 'chiusi', label: copy('Scaduti o chiusi', "Expired or closed") },
  { value: 'sospesi', label: copy('Sospesi', "Suspended") },
  { value: 'incerti', label: copy('Stato da verificare', "Status to be confirmed") },
  { value: 'informative', label: copy('Pubblicazioni informative', "Information notices") },
]

const GLASS_PANEL =
  'rounded-[20px] bg-[rgba(227,234,236,0.55)] backdrop-blur-md border border-white/70 shadow-[-7px_-7px_18px_rgba(255,255,255,0.9),12px_12px_42px_rgba(164,177,188,0.75)]'

const NEUMORPHIC_BUTTON =
  'inline-flex items-center justify-center rounded-lg bg-brand-ice text-brand-navy shadow-[-4px_-4px_10px_rgba(255,255,255,0.9),6px_6px_16px_rgba(164,177,188,0.7)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer'

const ambitoLabel = (id: AmbitoId) => AMBITI.find((a) => a.id === id)?.label ?? id
const destinatarioLabel = (id: DestinatarioId) => DESTINATARI.find((d) => d.id === id)?.label ?? id

/* -------------------------------------------------------------------------- */
/* Filtri ↔ URL: /bandi?ambito=cybersecurity&stato=aperti è condivisibile      */
/* -------------------------------------------------------------------------- */

function filtriDaUrl(): Filtri {
  const p = new URLSearchParams(window.location.search)
  const ambito = p.get('ambito')
  const destinatario = p.get('destinatari')
  const stato = p.get('stato')
  const livello = p.get('livello')
  return {
    testo: p.get('q') ?? '',
    ente: p.get('ente') ?? '',
    tipologia: p.get('tipologia') ?? '',
    budget: FASCE_BUDGET.find(o => o.value === p.get('budget'))?.value ?? '',
    ambito: AMBITI.some((a) => a.id === ambito) ? (ambito as AmbitoId) : '',
    destinatario: DESTINATARI.some((d) => d.id === destinatario) ? (destinatario as DestinatarioId) : '',
    stato: STATI_FILTRO.some((s) => s.value === stato) ? (stato as StatoFiltro) : 'tutti',
    livello: LIVELLI.includes(livello as Livello) ? (livello as Livello) : '',
  }
}

function scriviFiltriInUrl(f: Filtri) {
  const p = new URLSearchParams(window.location.search)
  const set = (k: string, v: string, vuoto = '') => (v && v !== vuoto ? p.set(k, v) : p.delete(k))
  set('ente', f.ente)
  set('tipologia', f.tipologia)
  set('budget', f.budget)
  set('q', f.testo.trim())
  set('ambito', f.ambito)
  set('destinatari', f.destinatario)
  set('stato', f.stato, 'tutti')
  set('livello', f.livello)
  const qs = p.toString()
  window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
}

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/* -------------------------------------------------------------------------- */
/* Hero                                                                        */
/* -------------------------------------------------------------------------- */

function Hero({ oggi, catalogo, aggiornato }: { oggi: Date; catalogo: Bando[]; aggiornato: string }) {
  const consulta = useContext(Consultazione)
  const attivi = filtraBandi(catalogo, { ...FILTRI_VUOTI, stato: 'attivi' }, oggi).length

  return (
    <section className="relative overflow-hidden rounded-b-[30px] bg-[url('/assets/sfondo_form.png')] bg-cover bg-center text-white pt-36 sm:pt-44 pb-16 sm:pb-20">
      <div className="container-page grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-12 lg:gap-16 items-end">
        <div className="reveal-element">
          {/* Hero corta (come Glossario e Innova.co): titolo 44 e testo 18 da computer */}
          <h1 className="text-[36px] lg:text-[44px] font-light text-brand-light-blue leading-[1.12] tracking-tight">
            {copy("Bandi e opportunità", "Funding opportunities")}
            <br />{copy(" per innovare", " for innovation")}</h1>
          <p className="mt-6 text-base lg:text-lg text-brand-light-blue/85 leading-relaxed max-w-[520px]">
            {copy("Selezioniamo i bandi di enti pubblici e privati per digitalizzazione, cybersecurity, innovazione, ricerca e sostenibilità. Li riassumiamo in modo chiaro e ti aiutiamo a capire se fanno per la tua realtà.", "We select public and private funding calls for digitalisation, cybersecurity, innovation, research and sustainability. We explain each opportunity and help you decide whether it suits your organisation.")}
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <button type="button"
              onClick={e => consulta(null, e.currentTarget)}
              className="inline-flex items-center rounded-[8.6px] border border-white/40 bg-brand-dark-navy/50 backdrop-blur-md px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_4px_rgba(0,0,0,0.25)] transition-all duration-300 hover:bg-brand-light-blue hover:text-brand-dark-navy hover:-translate-y-0.5 no-underline"
            >
              {copy("Richiedi una consulenza", "Request advice")}
            </button>
            <a
              href="#catalogo"
              onClick={(e) => {
                e.preventDefault()
                scrollTo('catalogo')
              }}
              className="inline-flex items-center rounded-[8.6px] border border-white/40 bg-brand-light-blue/80 px-5 py-2.5 text-sm font-semibold text-brand-dark-navy shadow-[0_4px_4px_rgba(0,0,0,0.25)] transition-all duration-300 hover:bg-white hover:-translate-y-0.5 no-underline"
            >
              {copy("Esplora tutti i bandi", "Explore all funding calls")}
            </a>
          </div>
        </div>

        <div className="reveal-element reveal-delay-200 lg:justify-self-end lg:max-w-[400px] border-l border-white/30 pl-6 py-2 text-white/90">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
            {aggiornato ? copy('Catalogo aggiornato al ', 'Directory updated on ') + formatData(aggiornato) : copy('Catalogo bandi', "Funding directory")}
          </p>
          <p className="mt-3 text-sm">
            <strong className="font-semibold text-white">
              {catalogo.length}{copy(" schede", " entries")}</strong>{' '}
            {copy("in catalogo · ", "in the directory · ")}<strong className="font-semibold text-white">{attivi}</strong>{' '}
            {attivi === 1 ? copy('aperto o in apertura', "open or opening soon") : copy('aperti o in apertura', "open or opening soon")}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-white/80">
            {copy("Le schede raccolgono bandi, aggiornamenti e pubblicazioni dell’archivio Campania DIH.", "Browse funding calls, updates and publications from the Campania DIH archive.")}
          </p>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Tre domande per orientarsi                                                  */
/* -------------------------------------------------------------------------- */

type Risposte = Partial<Record<(typeof DOMANDE)[number]['id'], string>>

function filtriDaRisposte(r: Risposte): Filtri {
  return {
    ...FILTRI_VUOTI,
    ambito: (r.ambito as AmbitoId) ?? '',
    destinatario: (r.destinatario as DestinatarioId) ?? '',
    stato: (r.tempi as StatoFiltro) ?? 'attivi',
  }
}

function Orientamento({ oggi, catalogo, onApplica }: { oggi: Date; catalogo: Bando[]; onApplica: (f: Filtri) => void }) {
  const consulta = useContext(Consultazione)
  const [step, setStep] = useState(0)
  const [risposte, setRisposte] = useState<Risposte>({})
  const inTransizione = useRef(false)
  const finito = step >= DOMANDE.length
  const domanda = DOMANDE[Math.min(step, DOMANDE.length - 1)]
  const risultati = finito ? filtraBandi(catalogo, filtriDaRisposte(risposte), oggi).length : 0

  const rispondi = (value: string | undefined) => {
    if (inTransizione.current) return
    inTransizione.current = true
    setRisposte((r) => ({ ...r, [domanda.id]: value }))
    // Piccola pausa per far vedere la selezione prima di passare alla domanda successiva
    window.setTimeout(
      () => {
        setStep((s) => s + 1)
        inTransizione.current = false
      },
      value ? 220 : 0,
    )
  }

  const ricomincia = () => {
    setRisposte({})
    setStep(0)
  }

  return (
    <section id="orientamento" className="container-page relative z-10 -mt-6 sm:-mt-4 scroll-mt-28">
      <div className={cn(GLASS_PANEL, 'grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-14 px-6 py-9 sm:px-12 sm:py-12 reveal-element')}>
        <div className="flex flex-col justify-center">
          <h2 className="text-2xl sm:text-[1.65rem] font-semibold text-brand-navy leading-tight">
            {copy("Troviamo insieme le opportunità più adatte a te", "Find funding opportunities that suit your organisation")}
          </h2>
          <p className="mt-3 text-sm text-brand-dark-navy/75 leading-relaxed">
            {copy("Tre domande, un clic per risposta.", "Answer three questions with one click each.")}
            <br />{copy(" Puoi fermarti quando vuoi.", " You can stop at any time.")}</p>
          <div className="mt-7 pt-7 border-t border-brand-navy/10">
            <button
              type="button"
              onClick={() => {
                onApplica(FILTRI_VUOTI)
                scrollTo('catalogo')
              }}
              className={cn(NEUMORPHIC_BUTTON, 'px-5 py-2.5 text-sm font-semibold')}
            >
              {copy("Preferisco vedere tutti i bandi", "Browse all funding calls")}
            </button>
          </div>
        </div>

        <div aria-live="polite">
          {!finito ? (
            <div key={domanda.id} role="group" aria-labelledby={`domanda-${domanda.id}`}>
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold text-brand-dark-navy">
                  {step + 1}{copy(" di ", " of ")}{DOMANDE.length}
                </span>
                <div className="flex gap-1.5" aria-hidden>
                  {DOMANDE.map((d, i) => (
                    <span
                      key={d.id}
                      className={cn(
                        'h-1 w-7 rounded-full transition-colors duration-300',
                        i <= step ? 'bg-brand-light-blue' : 'bg-brand-navy/10',
                      )}
                    />
                  ))}
                </div>
              </div>
              <h3 id={`domanda-${domanda.id}`} className="mt-4 text-xl sm:text-[1.4rem] font-medium text-brand-dark-navy">
                {domanda.titolo}
              </h3>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {domanda.opzioni.map((opzione) => {
                  const selezionata = risposte[domanda.id] === opzione.value
                  return (
                    <button
                      key={opzione.value}
                      type="button"
                      aria-pressed={selezionata}
                      onClick={() => rispondi(opzione.value)}
                      className={cn(
                        'group flex items-start gap-3 rounded-[10px] border px-4 py-3 text-left transition-all duration-300 cursor-pointer',
                        'bg-white/70 shadow-[0_6px_18px_rgba(1,49,103,0.10)] hover:-translate-y-0.5 hover:bg-white',
                        selezionata ? 'border-brand-light-blue bg-white' : 'border-white',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors',
                          selezionata ? 'border-brand-navy bg-brand-navy' : 'border-brand-navy/30 group-hover:border-brand-navy/60',
                        )}
                      >
                        {selezionata && <Check className="size-2.5 text-white" strokeWidth={3} />}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-brand-navy">{opzione.label}</span>
                        <span className="block mt-0.5 text-xs text-brand-navy/70 leading-snug">{opzione.hint}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
              <div className="mt-5 flex items-center justify-between gap-4">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-navy/70 hover:text-brand-navy cursor-pointer"
                  >
                    <ArrowLeft className="size-3.5" />{copy(" Indietro", " Back")}</button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => rispondi(undefined)}
                  className="text-xs font-semibold text-brand-dark-navy hover:text-brand-navy underline-offset-4 hover:underline cursor-pointer"
                >
                  {copy("Salta questa domanda", "Skip this question")}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col justify-center">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-navy/70">{copy("Le tue risposte", "Your answers")}</p>
              <h3 className="mt-3 text-xl sm:text-[1.4rem] font-medium text-brand-dark-navy">
                {risultati === 0
                  ? copy('Al momento nessun bando corrisponde alle tue risposte', "No funding calls currently match your answers")
                  : risultati === 1
                    ? copy('Abbiamo trovato 1 bando per te', "We found one funding call for you")
                    : copy(`Abbiamo trovato ${risultati} bandi per te`, `We found ${risultati} funding calls for you`)}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {DOMANDE.map((d) => {
                  const scelta = d.opzioni.find((o) => o.value === risposte[d.id])
                  return (
                    <li key={d.id} className="rounded-full bg-white/70 border border-white px-3 py-1 text-xs text-brand-navy">
                      {scelta?.label ?? copy('Qualsiasi', "Any")}
                    </li>
                  )
                })}
              </ul>
              <p className="mt-4 text-sm text-brand-dark-navy/75 leading-relaxed max-w-[520px]">
                {risultati === 0
                  ? copy('Nuovi bandi vengono aggiunti di continuo. Raccontaci il tuo progetto: ti segnaliamo noi le opportunità in arrivo.', "New calls are added regularly. Tell us about your project and we’ll alert you to upcoming opportunities.")
                  : copy('Verifica i dettagli di ciascun bando o chiedi ai nostri consulenti se la tua impresa ha i requisiti.', "Check the details of each call or ask our advisers whether your business meets the requirements.")}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                {risultati > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      onApplica(filtriDaRisposte(risposte))
                      scrollTo('catalogo')
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-brand-navy hover:bg-brand-dark-navy px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(1,49,103,0.35)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                  >
                    {copy("Vedi i bandi ", "View funding calls ")}<ArrowRight className="size-4" />
                  </button>
                ) : (
                  <button type="button"
                    onClick={e => consulta(null, e.currentTarget)}
                    className="inline-flex items-center gap-2 rounded-lg bg-brand-navy hover:bg-brand-dark-navy px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(1,49,103,0.35)] transition-all duration-300 hover:-translate-y-0.5 no-underline"
                  >
                    {copy("Chiedi una consulenza ", "Request advice ")}<ArrowRight className="size-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={ricomincia}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-navy/70 hover:text-brand-navy cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />{copy(" Ricomincia", " Start again")}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Catalogo                                                                    */
/* -------------------------------------------------------------------------- */

function SelectFiltro<T extends string>({
  id,
  label,
  value,
  onChange,
  opzioni,
}: {
  id: string
  label: string
  value: T
  onChange: (v: T) => void
  opzioni: { value: T; label: string }[]
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-brand-navy">
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          className="w-full appearance-none rounded-md border border-white/80 bg-white/60 px-3.5 py-2.5 pr-9 text-sm text-brand-dark-navy focus:outline-none focus:ring-2 focus:ring-brand-light-blue cursor-pointer"
        >
          {opzioni.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-brand-navy/60" />
      </div>
    </div>
  )
}

const BADGE: Record<Stato, string> = {
  'in-scadenza': 'bg-brand-dark-navy text-white',
  aperto: 'bg-brand-pale-blue text-brand-navy',
  'in-apertura': 'border border-dashed border-brand-dark-navy/60 text-brand-dark-navy',
  sospeso: 'bg-amber-100 text-amber-900',
  informativo: 'bg-brand-ice text-brand-navy',
  incerto: 'border border-brand-navy/30 text-brand-navy',
  chiuso: 'bg-brand-ice text-brand-dark-navy/50',
}

function BandoCard({ bando, oggi }: { bando: Bando; oggi: Date }) {
  const consulta = useContext(Consultazione)
  const [aperto, setAperto] = useState(() => new URLSearchParams(location.search).get('q') === bando.id)
  const stato = statoBando(bando, oggi)
  const chiuso = stato === 'chiuso'
  const scadenza = testoScadenza(bando, oggi)
  const dettagliId = `dettagli-${bando.id}`

  const voci: [string, string | undefined][] = [
    [stato === 'informativo' ? copy('Ente promotore', "Promoting organisation") : copy('Ente erogatore o promotore', "Funding body or promoter"), bando.ente],
    [copy('Livello territoriale', "Geographical scope"), levelLabels[bando.livello]],
    [copy('Tipologia', "Type of funding"), bando.tipologia],
    [copy('Ambiti', "Themes"), bando.ambiti.map(ambitoLabel).join(', ')],
    [copy('Beneficiari / destinatari', "Beneficiaries / target groups"), bando.destinatari.map(destinatarioLabel).join(', ')],
    [copy('Requisiti dei destinatari', "Eligibility requirements"), bando.requisiti],
    ['Budget', bando.budget ?? copy('Non indicato nella fonte', "Not specified by the source")],
    [copy('Termini', "Application period"), bando.noteTermini && bando.modalita !== 'ricorrente' ? bando.noteTermini : undefined],
    [copy('Il supporto del DIH', "How Campania DIH can help"), bando.coinvolgimentoDih],
  ]

  return (
    <article
      className={cn(
        'flex flex-col rounded-[10px] border px-5 pt-4 pb-4 transition-shadow duration-300',
        chiuso
          ? 'bg-white/45 border-white/70 shadow-[0_6px_20px_rgba(1,49,103,0.06)]'
          : 'bg-white border-white shadow-[0_10px_30px_rgba(1,49,103,0.10)] hover:shadow-[0_14px_36px_rgba(1,49,103,0.16)]',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none', BADGE[stato])}>
          {STATO_LABEL[stato]}
        </span>
        <button
          type="button"
          onClick={() => setAperto((v) => !v)}
          aria-expanded={aperto}
          aria-controls={dettagliId}
          aria-label={aperto ? copy(`Chiudi i dettagli di ${bando.titolo}`, `Hide details for ${bando.titolo}`) : copy(`Apri i dettagli di ${bando.titolo}`, `Show details for ${bando.titolo}`)}
          className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-brand-dark-navy/25 bg-white text-brand-dark-navy transition-all duration-300 hover:border-brand-navy hover:bg-brand-ice cursor-pointer"
        >
          <Plus className={cn('size-3.5 transition-transform duration-300', aperto && 'rotate-45')} strokeWidth={2.5} />
        </button>
      </div>

      <h3
        className={cn(
          'mt-3 text-[15px] sm:text-base font-semibold leading-snug',
          chiuso ? 'text-brand-dark-navy/60' : 'text-brand-dark-navy',
        )}
      >
        {bando.titolo}
      </h3>

      <div id={dettagliId} hidden={!aperto} className="mt-3 text-sm text-brand-dark-navy/80 leading-relaxed">
        {bando.abstract.map((p) => (
          <p key={p} className="mb-2 last:mb-0">
            {p}
          </p>
        ))}
        <dl className="mt-4 space-y-2 text-[13px]">
          {voci
            .filter((v): v is [string, string] => Boolean(v[1]))
            .map(([k, v]) => (
              <div key={k}>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-dark-navy/50">{k}</dt>
                <dd className="text-brand-dark-navy">{v}</dd>
              </div>
            ))}
        </dl>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {bando.link && <a
            href={bando.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-navy hover:bg-brand-dark-navy px-4 py-2 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(1,49,103,0.3)] transition-all duration-300 hover:-translate-y-0.5 no-underline"
          >
            {copy("Consulta la fonte ", "View original source ")}<ArrowUpRight className="size-3.5" />
          </a>}
          {!BANDI_DEMO.some(d => d.id === bando.id) && (
            <button type="button"
              onClick={e => consulta(bando, e.currentTarget)}
              className="inline-flex items-center rounded-lg bg-brand-ice px-4 py-2 text-xs font-semibold text-brand-dark-navy shadow-[0_4px_10px_rgba(1,49,103,0.15)] transition-all duration-300 hover:-translate-y-0.5 no-underline"
            >
              {copy("Chiedi una consulenza", "Request advice")}
            </button>
          )}
        </div>
        {bando.pubblicazioni && (
          <div className="mt-4 border-t border-brand-navy/10 pt-3">
            <p className="text-xs font-semibold text-brand-navy">{copy("Dall’archivio Campania DIH", "From the Campania DIH archive")}</p>
            <ul className="mt-1.5 space-y-2">
              {bando.pubblicazioni.map(p => (
                <li key={p.wpId} className="text-xs">
                  <time dateTime={p.data} className="block text-brand-dark-navy/70">{formatData(p.data)}</time>
                  <a href={'/news/' + encodeURIComponent(p.slug)} className="text-brand-navy underline underline-offset-2">{p.titolo}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
        {bando.approfondimento && (
          <a
            href={bando.approfondimento}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-navy hover:underline underline-offset-4"
          >
            {copy("Leggi l'approfondimento nelle news ", "Read the full news article ")}<ArrowRight className="size-3" />
          </a>
        )}
      </div>

      <div className="mt-auto pt-4">
        <div className="border-t border-brand-dark-navy/10 pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-dark-navy/60">{copy("Scadenza", "Deadline")}</p>
          <p className={cn('mt-0.5 text-sm', chiuso ? 'text-brand-dark-navy/55' : 'text-brand-dark-navy')}>
            <strong className="font-semibold">{scadenza.principale}</strong>
            {scadenza.dettaglio && <span className="ml-1.5 text-xs text-brand-dark-navy/60">{scadenza.dettaglio}</span>}
          </p>
        </div>
      </div>
    </article>
  )
}

function Paginazione({ pagina, totale, onCambia }: { pagina: number; totale: number; onCambia: (p: number) => void }) {
  if (totale <= 1) return null

  // Prima, ultima e le pagine vicine a quella corrente; i salti diventano "…"
  const pagine = Array.from({ length: totale }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totale || Math.abs(p - pagina) <= 1,
  )

  return (
    <nav aria-label={copy("Paginazione bandi", "Funding directory pages")} className="mt-12 flex items-center gap-3 sm:gap-4">
      <button
        type="button"
        onClick={() => onCambia(pagina - 1)}
        disabled={pagina === 1}
        aria-label={copy("Pagina precedente", "Previous page")}
        className={cn(NEUMORPHIC_BUTTON, 'size-11 text-brand-light-blue disabled:opacity-40 disabled:pointer-events-none')}
      >
        <ArrowLeft className="size-5" />
      </button>
      {pagine.map((p, i) => (
        <span key={p} className="flex items-center gap-3 sm:gap-4">
          {i > 0 && p - pagine[i - 1] > 1 && <span className="text-sm text-brand-navy">…</span>}
          <button
            type="button"
            onClick={() => onCambia(p)}
            aria-current={p === pagina ? 'page' : undefined}
            className={cn(
              'text-2xl font-normal transition-colors cursor-pointer',
              p === pagina ? 'text-brand-light-blue font-light' : 'text-brand-navy hover:text-brand-light-blue',
            )}
          >
            {p}
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={() => onCambia(pagina + 1)}
        disabled={pagina === totale}
        aria-label={copy("Pagina successiva", "Next page")}
        className={cn(NEUMORPHIC_BUTTON, 'size-11 text-brand-light-blue disabled:opacity-40 disabled:pointer-events-none')}
      >
        <ArrowRight className="size-5" />
      </button>
    </nav>
  )
}

function Catalogo({
  catalogo,
  oggi,
  filtri,
  setFiltri,
}: {
  oggi: Date
  filtri: Filtri
  setFiltri: (f: Filtri) => void
  catalogo: Bando[]
}) {
  const consulta = useContext(Consultazione)
  const enti = useMemo(() => fundingFilterOptions(catalogo, 'ente'), [catalogo])
  const tipologie = useMemo(() => fundingFilterOptions(catalogo, 'tipologia'), [catalogo])
  // La pagina corrente vale solo per i filtri con cui è stata scelta: nuovi filtri = pagina 1
  const [scelta, setScelta] = useState({ filtri, pagina: 1 })
  const pagina = scelta.filtri === filtri ? scelta.pagina : 1
  const gridRef = useRef<HTMLDivElement>(null)

  const risultati = useMemo(() => ordinaBandi(filtraBandi(catalogo, filtri, oggi), oggi), [catalogo, filtri, oggi])
  const totalePagine = Math.max(1, Math.ceil(risultati.length / PER_PAGINA))
  const visibili = risultati.slice((pagina - 1) * PER_PAGINA, pagina * PER_PAGINA)
  const filtriAttivi = JSON.stringify(filtri) !== JSON.stringify(FILTRI_VUOTI)

  const aggiorna = (parziale: Partial<Filtri>) => setFiltri({ ...filtri, ...parziale })

  const cambiaPagina = (p: number) => {
    setScelta({ filtri, pagina: p })
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="catalogo" className="container-page mt-24 sm:mt-28 scroll-mt-28">
      <div className="reveal-element sm:px-[38px]">
        <h2 className="text-3xl sm:text-[2.2rem] font-medium text-brand-navy">{copy("Esplora tutti i bandi", "Explore all funding calls")}</h2>
        <p className="mt-2 text-sm sm:text-[15px] text-brand-navy/90 leading-relaxed max-w-[640px]">
          {copy("Il catalogo completo, con ricerca libera e filtri. Apri un bando con + per vederne sintesi, requisiti, budget e scadenza.", "Search and filter the full directory. Select + to see the summary, eligibility requirements, budget and deadline for a call.")}
        </p>
      </div>

      {DEMO && (
        <p className="mt-6 sm:mx-[38px] rounded-lg border border-dashed border-brand-navy/40 bg-white/40 px-4 py-2.5 text-xs text-brand-navy">
          <strong>{copy("Modalità anteprima:", "Preview mode:")}</strong>{copy(" oltre ai bandi reali sono mostrati ", " alongside the published calls, this view shows ")}{BANDI_DEMO.length}{copy(" bandi di esempio. Online, senza ", " example calls. Without ")}<code>?demo</code>{copy(" nell'indirizzo, compaiono solo i bandi reali.", " in the URL, only published calls are shown.")}</p>
      )}

      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className={cn(GLASS_PANEL, 'mt-8 px-6 py-8 sm:px-[38px] sm:py-10 reveal-element')}
      >
        <label htmlFor="cerca-bandi" className="block text-sm text-brand-navy">
          {copy("Cerca", "Search")}
        </label>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-brand-navy/50" />
          <input
            id="cerca-bandi"
            type="search"
            value={filtri.testo}
            onChange={(e) => aggiorna({ testo: e.target.value })}
            placeholder={copy("Titolo, ente o parola chiave", "Title, organisation or keyword")}
            className="w-full rounded-md border border-white/80 bg-white/60 py-2.5 pl-10 pr-4 text-sm text-brand-dark-navy placeholder:text-brand-navy/40 focus:outline-none focus:ring-2 focus:ring-brand-light-blue"
          />
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <SelectFiltro
            id="filtro-tipologia" label={copy("Tipologia", "Type of funding")} value={filtri.tipologia}
            onChange={(v) => aggiorna({ tipologia: v })}
            opzioni={[{ value: '', label: copy('Tutte le tipologie', "All funding types") }, ...tipologie]}
          />
          <SelectFiltro
            id="filtro-ente" label={copy("Ente erogatore o promotore", "Funding body or promoter")} value={filtri.ente}
            onChange={(v) => aggiorna({ ente: v })}
            opzioni={[{ value: '', label: copy('Tutti gli enti', "All organisations") }, ...enti]}
          />
          <SelectFiltro<FasciaBudget | ''>
            id="filtro-budget" label={copy("Budget complessivo", "Total budget")} value={filtri.budget}
            onChange={(v) => aggiorna({ budget: v })}
            opzioni={[{ value: '', label: copy('Tutti gli importi', "All amounts") }, ...FASCE_BUDGET]}
          />
          <SelectFiltro
            id="filtro-ambito"
            label={copy("Ambito", "Theme")}
            value={filtri.ambito}
            onChange={(v) => aggiorna({ ambito: v })}
            opzioni={[{ value: '', label: copy('Tutti gli ambiti', "All themes") }, ...AMBITI.map((a) => ({ value: a.id, label: a.label }))]}
          />
          <SelectFiltro
            id="filtro-destinatari"
            label={copy("Beneficiari", "Beneficiaries")}
            value={filtri.destinatario}
            onChange={(v) => aggiorna({ destinatario: v })}
            opzioni={[{ value: '', label: copy('Tutti', "All") }, ...DESTINATARI.map((d) => ({ value: d.id, label: d.label }))]}
          />
          <SelectFiltro
            id="filtro-stato"
            label={copy("Stato", "Status")}
            value={filtri.stato}
            onChange={(v) => aggiorna({ stato: v })}
            opzioni={STATI_FILTRO}
          />
          <SelectFiltro
            id="filtro-livello"
            label={copy("Livello territoriale", "Geographical scope")}
            value={filtri.livello}
            onChange={(v) => aggiorna({ livello: v })}
            opzioni={[{ value: '', label: copy('Tutti', "All") }, ...LIVELLI.map((l) => ({ value: l, label: levelLabels[l] }))]}
          />
        </div>
      </form>

      <div ref={gridRef} className="mt-12 sm:px-[38px] scroll-mt-28">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3" aria-live="polite">
          <p className="text-sm text-brand-navy">
            {risultati.length === 1 ? copy('1 scheda', "1 entry") : copy(`${risultati.length} schede`, `${risultati.length} entries`)}
            {filtriAttivi ? copy(' per i filtri selezionati', " for the selected filters") : copy(' in catalogo', " in the directory")}
          </p>
          {filtriAttivi && (
            <button
              type="button"
              onClick={() => setFiltri(FILTRI_VUOTI)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-navy/70 hover:text-brand-navy cursor-pointer"
            >
              <RotateCcw className="size-3.5" />{copy(" Azzera filtri", " Reset filters")}</button>
          )}
        </div>

        {visibili.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
            {visibili.map((b) => (
              <BandoCard key={b.id} bando={b} oggi={oggi} />
            ))}
          </div>
        ) : (
          <div className="rounded-[10px] border border-white bg-white/60 px-6 py-10 text-center">
            <p className="text-base font-semibold text-brand-dark-navy">{copy("Nessun bando corrisponde ai filtri scelti", "No funding calls match your filters")}</p>
            <p className="mt-2 text-sm text-brand-dark-navy/70">
              {copy("Prova ad allargare la ricerca oppure chiedi ai nostri consulenti: ti segnaliamo le opportunità in arrivo.", "Try broadening your search or ask our advisers about upcoming opportunities.")}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setFiltri(FILTRI_VUOTI)}
                className={cn(NEUMORPHIC_BUTTON, 'px-5 py-2.5 text-sm font-semibold')}
              >
                {copy("Azzera filtri", "Reset filters")}
              </button>
              <button type="button"
                onClick={e => consulta(null, e.currentTarget)}
                className="inline-flex items-center rounded-lg bg-brand-navy hover:bg-brand-dark-navy px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(1,49,103,0.35)] transition-all duration-300 hover:-translate-y-0.5 no-underline"
              >
                {copy("Chiedi una consulenza", "Request advice")}
              </button>
            </div>
          </div>
        )}

        <Paginazione pagina={pagina} totale={totalePagine} onCambia={cambiaPagina} />
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Banner consulenza                                                           */
/* -------------------------------------------------------------------------- */

const SUPPORTO = [
  { titolo: copy('Verifica dei requisiti', "Eligibility check"), testo: copy('Una prima valutazione della tua idoneità.', "An initial assessment of whether you qualify.") },
  { titolo: copy('Preparazione della domanda', "Application preparation"), testo: copy('Documenti, scadenze e passaggi da seguire.', "Documents, deadlines and steps to follow.") },
  { titolo: copy('Interpretazione del bando', "Understanding a call"), testo: copy('Spese ammissibili, vincoli e punti critici.', "Eligible costs, restrictions and points to check.") },
  { titolo: copy('Le opportunità giuste', "Relevant opportunities"), testo: copy('Quali bandi conviene seguire per la tua impresa.', "Which funding calls should your business follow?") },
]

function ConsulenzaBanner() {
  const consulta = useContext(Consultazione)
  return (
    <section data-no-glow className="mt-24 sm:mt-32 mb-20 sm:mb-28">
      <div className="container-page">
        {/* Sfondo blu e riquadro glass hanno la stessa misura: perfettamente sovrapposti */}
        <div className="rounded-[12px] overflow-hidden bg-[url('/assets/sfondo_form.png')] bg-cover bg-center reveal-element">
        <div className="glass-stroke-container rounded-[12px] backdrop-blur-[3px] px-7 py-10 sm:px-10 sm:py-12 grid grid-cols-1 lg:grid-cols-[1.15fr_1.3fr] gap-10 lg:gap-12 items-center text-white">
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-brand-light-blue">{copy("Servizio di consulenza", "Advisory service")}</p>
            <h2 className="mt-3 text-3xl sm:text-[2.1rem] font-medium text-white leading-[1.15] max-w-[440px]">
              {copy("Non sai se la tua impresa ha i requisiti?", "Unsure whether your business qualifies?")}
            </h2>
            <p className="mt-5 text-[15px] text-white/85 leading-relaxed max-w-[360px]">
              {copy("I bandi sono scritti in linguaggio tecnico e cambiano spesso. I nostri consulenti ti aiutano a capire, prima di investire tempo nella domanda.", "Bands are written in technical language and often change. Our consultants help you understand, before investing time in the question.")}
            </p>
            <button type="button"
              onClick={e => consulta(null, e.currentTarget)}
              className="mt-6 inline-flex rounded-md bg-brand-pale-blue px-5 py-2 text-[15px] font-semibold text-brand-navy transition-all duration-300 hover:bg-white hover:-translate-y-0.5 no-underline"
            >
              {copy("Contattaci", "Contact us")}
            </button>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-7">
            {SUPPORTO.map((s) => (
              <div key={s.titolo}>
                <dt className="text-sm font-semibold text-white">{s.titolo}</dt>
                <dd className="mt-1 text-[13px] text-brand-light-blue/90 leading-snug">{s.testo}</dd>
              </div>
            ))}
          </dl>
        </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Pagina                                                                      */
/* -------------------------------------------------------------------------- */

function CatalogoCaricato({ rows }: { rows: BandoRecord[] }) {
  const bandi = useMemo(() => rows.map(row => ({
    ...(isEnglish() ? englishGrant(row.scheda, row.en) : row.scheda),
    id: row.id,
    originalFilters: { ente: row.scheda.ente, tipologia: row.scheda.tipologia },
  })), [rows])
  const catalogo = useMemo(() => DEMO ? [...bandi, ...BANDI_DEMO] : bandi, [bandi])
  const ultimo = rows.reduce((max,r) => r.updated_at > max ? r.updated_at : max, '')
  const aggiornato = ultimo ? new Date(ultimo).toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' }) : ''
  const [consulenza, setConsulenza] = useState<{ bando: Bando | null; trigger: HTMLElement } | null>(null)
  const [oggi, setOggi] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setOggi(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  const [filtri, setFiltri] = useState<Filtri>(filtriDaUrl)

  useEffect(() => scriviFiltriInUrl(filtri), [filtri])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible')
            observer.unobserve(entry.target)
          }
        }),
      { threshold: 0.1 },
    )
    document.querySelectorAll('.reveal-element').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <Consultazione.Provider value={(bando, trigger) => setConsulenza({bando, trigger})}>
      <Navbar />

      <main className="flex-grow">
        <Hero oggi={oggi} catalogo={catalogo} aggiornato={aggiornato} />
        <div className="pt-10 sm:pt-14">
          <Orientamento catalogo={catalogo} oggi={oggi} onApplica={setFiltri} />
        </div>
        <Catalogo catalogo={catalogo} oggi={oggi} filtri={filtri} setFiltri={setFiltri} />
        <ConsulenzaBanner />
      </main>

      <Footer />
      {consulenza && <ConsulenzaDialog initial={consulenza.bando} trigger={consulenza.trigger} bandi={bandi} onClose={() => setConsulenza(null)} />}
    </Consultazione.Provider>
  )
}

export function BandiPage() {
  const [rows, setRows] = useState<BandoRecord[] | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    let loading = false
    const load = async () => {
      if (loading || document.hidden) return
      loading = true
      try {
        const data = await listBandi()
        if (active) { setRows(data); setError(false) }
      } catch { if (active) setError(true) }
      finally { loading = false }
    }
    void load()
    window.addEventListener('focus', load)
    document.addEventListener('visibilitychange', load)
    return () => {
      active = false
      window.removeEventListener('focus', load)
      document.removeEventListener('visibilitychange', load)
    }
  }, [attempt])
  if (rows) return <CatalogoCaricato rows={rows} />
  return <><Navbar /><main className="container-page min-h-[60vh] pt-40">
    {error ? <div role="alert">{copy("Il catalogo non è disponibile. ", "The directory is unavailable. ")}<button className="underline" onClick={() => { setError(false); setAttempt(n => n+1) }}>{copy("Riprova", "Try again")}</button></div>
      : <p role="status">{copy("Caricamento del catalogo bandi…", "Loading the funding directory…")}</p>}
  </main><Footer /></>
}
