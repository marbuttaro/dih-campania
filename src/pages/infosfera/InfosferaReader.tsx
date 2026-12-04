import { copy } from '../../i18n/copy'
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, Download, ExternalLink, Lock, Minus, Plus, X } from 'lucide-react'
import { Field } from '@/pages/innova-co/SolutionRequestModal'
import { requestAccess, type MagazineAccess } from './infosferaAccess'
import { MagazineDownload } from './MagazineDownload'
const FullIssueReader = lazy(() => import('./FullIssueReader'))
import { cn } from '@/lib/utils'
import type { InfosferaIssue } from './infosferaData'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** Larghezza / altezza di una pagina della rivista (A4) */
const PAGE_RATIO = 1100 / 1556
const ZOOM_LEVELS = [1, 1.5, 2, 2.5, 3]

/** Dimensioni dell'area di lettura, per calcolare quanto è grande la pagina a zoom 100% */
function useElementSize<T extends HTMLElement>() {
  // Ref a callback: l'area di lettura si smonta quando compare il form e si rimonta tornando indietro
  const [element, setElement] = useState<T | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    if (!element) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return [setElement, element, size] as const
}

function ZoomControls({
  zoomIndex,
  onChange,
}: {
  zoomIndex: number
  onChange: (zoomIndex: number) => void
}) {
  const buttonClass =
    'inline-flex size-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent'
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 p-1 backdrop-blur-sm">
      <button
        type="button"
        onClick={() => onChange(zoomIndex - 1)}
        disabled={zoomIndex === 0}
        aria-label={copy("Riduci zoom", "Zoom out")}
        className={buttonClass}
      >
        <Minus className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => onChange(0)}
        title={copy("Torna alla pagina intera", "Return to full-page view")}
        className="min-w-14 rounded-full px-2 py-1.5 text-xs font-semibold tabular-nums text-white hover:bg-white/15"
      >
        {Math.round(ZOOM_LEVELS[zoomIndex] * 100)}%
      </button>
      <button
        type="button"
        onClick={() => onChange(zoomIndex + 1)}
        disabled={zoomIndex === ZOOM_LEVELS.length - 1}
        aria-label={copy("Aumenta zoom", "Zoom in")}
        className={buttonClass}
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}

function useIsDesktop() {
  const query = '(min-width: 1024px)'
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])
  return matches
}

/** Da desktop le pagine si leggono a doppia pagina come una rivista: copertina da sola, poi 2-3, 4-5… */
function buildViews(pageCount: number, spreads: boolean, blankPages: number[] = []): number[][] {
  if (!spreads)
    return Array.from({ length: pageCount }, (_, i) => [i]).filter(([i]) => !blankPages.includes(i + 1))
  const views: number[][] = [[0]]
  for (let i = 1; i < pageCount; i += 2) views.push(i + 1 < pageCount ? [i, i + 1] : [i])
  return views
}

function DownloadPanel({ issue, access, onRead }: { issue: InfosferaIssue; access: MagazineAccess; onRead: () => void }) {
  const button = 'inline-flex items-center justify-center gap-2 rounded-lg bg-brand-navy px-6 py-3 text-sm font-semibold text-white no-underline hover:bg-brand-dark-navy'
  return <div className="text-center">
    <Dialog.Title className="text-2xl sm:text-3xl font-light text-brand-navy">{copy("Il numero completo è tuo", "Your full issue is ready")}</Dialog.Title>
    <Dialog.Description className="mt-3 text-base text-brand-dark-navy/70">{copy("Grazie! Puoi sfogliare tutte le pagine di Infosfera ", "Thank you! You can now browse every page of Infosfera ")}{issue.label}{copy(" oppure scaricare il PDF.", " or download the PDF.")}</Dialog.Description>
    <div className="mt-8 flex flex-col items-center gap-3">
      <button type="button" onClick={onRead} className={button}><ExternalLink className="size-4"/>{copy(" Sfoglia il numero completo", " Browse the full issue")}</button>
      <MagazineDownload id={issue.id} access={access} className={button}/>
    </div>
  </div>
}

function LeadForm({ issue, onUnlocked }: { issue: InfosferaIssue; onUnlocked: (access: MagazineAccess) => void }) {
  const [nome, setNome] = useState('')
  const [website, setWebsite] = useState('')
  const [email, setEmail] = useState('')
  const [consensoPrivacy, setConsensoPrivacy] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const canSubmit =
    nome.trim() !== '' && nome.trim().length <= 100 && EMAIL_PATTERN.test(email.trim()) && consensoPrivacy

  const handleSubmit = async () => {
    if (!canSubmit || sending) return
    setSending(true)
    setError('')
    try {
      const result = await requestAccess(issue.id, {name:nome,email,privacy:consensoPrivacy,website})
      if (!result) throw new Error(copy('Accesso non riuscito. Riprova.', "Couldn’t grant access. Please try again."))
      onUnlocked(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : copy('Non è stato possibile inviare la richiesta. Riprova tra qualche istante.', "We couldn’t send your request. Please try again in a moment."))
    } finally {
      setSending(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        void handleSubmit()
      }}
    >
      <Dialog.Title className="flex items-center justify-center gap-3 text-center text-[22px] sm:text-3xl font-light text-brand-navy leading-tight">
        <span className="hidden sm:inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-light-blue/20 border border-brand-light-blue/40">
          <Lock className="size-4 text-brand-navy" />
        </span>
        {copy("Continua a leggere Infosfera", "Continue reading Infosfera")}
      </Dialog.Title>
      <Dialog.Description className="mt-2 mb-5 sm:mb-6 [@media(max-height:700px)]:mb-3 text-center text-[13px] sm:text-sm leading-snug text-brand-dark-navy/70">
        {copy("L’anteprima fino all’editoriale è gratuita. Lascia nome ed email per sfogliare o scaricare il numero completo.", "You can preview each issue through the editorial. Enter your name and email address to read or download the full issue.")}
      </Dialog.Description>

      <div className="space-y-4 [@media(max-height:700px)]:space-y-3">
        <Field label={copy("Nome", "First name")} value={nome} onChange={setNome} />
        <div aria-hidden="true" className="hidden"><label>{copy("Sito web", "Website")}<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label></div>
        <Field label="Email" value={email} onChange={setEmail} type="email" />
        <label className="flex items-start gap-3 text-sm leading-snug cursor-pointer">
          <input type="checkbox" checked={consensoPrivacy} onChange={e=>setConsensoPrivacy(e.target.checked)} className="mt-1 size-5 shrink-0 accent-brand-navy"/>
          <span>{copy("Ho letto l’", "I have read the")}<a href="https://www.campaniadih.it/privacy-policy-2/" target="_blank" rel="noopener noreferrer" className="font-semibold underline">{copy("informativa privacy", "privacy notice")}</a>{copy(" e richiedo l’accesso alla rivista. Nome ed email sono raccolti per gestire questa richiesta; non viene attivata alcuna iscrizione a newsletter.", " and request access to the magazine. My name and email address will be used to process this request. This does not subscribe me to a newsletter.")}</span>
        </label>
        <p className="text-sm text-brand-dark-navy/70">{copy("Ti riconosciamo su questo browser per 6 mesi (180 giorni): potrai leggere e scaricare tutti i numeri senza reinserire i dati. Alla scadenza o se cancelli i cookie, ti chiederemo nuovamente nome ed email.", "We’ll remember this browser for 180 days (about six months), so you can read and download any issue without entering your details again. After that, or if you clear your cookies, we’ll ask for your name and email again.")}</p>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm leading-snug text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit || sending}
        className={cn(
          'mt-5 sm:mt-6 [@media(max-height:700px)]:mt-4 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-brand-navy hover:bg-brand-dark-navy px-6 py-3 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(1,49,103,0.35)] transition-all',
          !canSubmit || sending ? 'opacity-40 cursor-not-allowed' : 'hover:-translate-y-0.5',
        )}
      >
        <Download className="size-4" />
        {sending ? copy('Invio in corso…', "Sending…") : copy('Accedi al numero completo', "Access the full issue")}
      </button>
    </form>
  )
}

function ArrowButton({
  direction,
  onClick,
  disabled,
}: {
  direction: 'prev' | 'next'
  onClick: () => void
  disabled?: boolean
}) {
  const Icon = direction === 'prev' ? ArrowLeft : ArrowRight
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === 'prev' ? copy('Pagina precedente', "Previous page") : copy('Pagina successiva', "Next page")}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white border border-white/20 transition-colors hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed"
    >
      <Icon className="size-5" />
    </button>
  )
}

/**
 * Sfogliatore di anteprima: le pagine fino all'editoriale si leggono liberamente,
 * andando oltre compare il form (nome ed email) che sblocca il PDF completo.
 */
export function InfosferaReader({
  issue,
  open,
  onOpenChange,
}: {
  issue: InfosferaIssue
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const pages = useMemo(() => issue.previewPages ?? [], [issue.previewPages])
  const isDesktop = useIsDesktop()
  const views = useMemo(
    () => buildViews(pages.length, isDesktop, issue.blankPages),
    [pages.length, isDesktop, issue.blankPages],
  )
  const [index, setIndex] = useState(0)
  const [touchX, setTouchX] = useState<number | null>(null)
  const [zoomIndex, setZoomIndex] = useState(0)
  const zoom = ZOOM_LEVELS[zoomIndex]
  const [viewportRef, viewportEl, viewport] = useElementSize<HTMLDivElement>()
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  // Il lettore viene montato a ogni apertura: si riparte dalla copertina
  const [access, setAccess] = useState<MagazineAccess | null>(null)
  const [full, setFull] = useState(false)
  const [checking, setChecking] = useState(true)
  useEffect(() => {
    let alive=true
    requestAccess(issue.id).then(result=>{if(alive)setAccess(result)}).catch(()=>{}).finally(()=>{if(alive)setChecking(false)})
    return ()=>{alive=false}
  },[issue.id])

  // index === views.length è la "pagina" con il form / download
  const gateIndex = views.length
  const atGate = index >= gateIndex
  const current = atGate ? [] : views[index]

  // Passando da singola a doppia pagina (o viceversa) resta visibile la stessa pagina
  const [prevViews, setPrevViews] = useState(views)
  if (prevViews !== views) {
    const firstPage = prevViews[index]?.[0]
    setPrevViews(views)
    const next = firstPage === undefined ? -1 : views.findIndex((v) => v[v.length - 1] >= firstPage)
    setIndex(next === -1 ? views.length : next)
  }

  const go = useCallback(
    (delta: number) => setIndex((i) => Math.min(Math.max(i + delta, 0), gateIndex)),
    [gateIndex],
  )
  // Punto della pagina al centro dello schermo prima di uno zoom: resta al centro anche dopo
  const zoomCenter = useRef<{ x: number; y: number } | null>(null)
  const setZoom = useCallback(
    (i: number) => {
      if (viewportEl) {
        const { scrollLeft, scrollTop, clientWidth, clientHeight, scrollWidth, scrollHeight } = viewportEl
        zoomCenter.current = {
          x: (scrollLeft + clientWidth / 2) / scrollWidth,
          y: (scrollTop + clientHeight / 2) / scrollHeight,
        }
      }
      setZoomIndex(Math.min(Math.max(i, 0), ZOOM_LEVELS.length - 1))
    },
    [viewportEl],
  )

  // Cambiando pagina si riparte dall'alto
  useEffect(() => {
    viewportEl?.scrollTo({ top: 0, left: 0 })
  }, [index, viewportEl])

  // Altezza di pagina a zoom 100%: la vista (singola o doppia) entra tutta nell'area di lettura
  const fitHeight = Math.min(viewport.height, viewport.width / (Math.max(current.length, 1) * PAGE_RATIO))
  const pageHeight = Math.floor(fitHeight * zoom)

  useLayoutEffect(() => {
    const center = zoomCenter.current
    if (!viewportEl || !center) return
    zoomCenter.current = null
    viewportEl.scrollTo({
      left: center.x * viewportEl.scrollWidth - viewportEl.clientWidth / 2,
      top: center.y * viewportEl.scrollHeight - viewportEl.clientHeight / 2,
    })
  }, [zoom, viewportEl])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === '+' || e.key === '=') setZoom(zoomIndex + 1)
      if (e.key === '-') setZoom(zoomIndex - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, go, setZoom, zoomIndex])

  const pageLabel = atGate
    ? copy('Fine anteprima', "End of preview")
    : current.length > 1
      ? copy(`Pagine ${current[0] + 1}–${current[1] + 1} di ${pages.length}`, `Pages ${current[0] + 1}–${current[1] + 1} of ${pages.length}`)
      : copy(`Pagina ${current[0] + 1} di ${pages.length}`, `Page ${current[0] + 1} of ${pages.length}`)

  if (full && access) return <Suspense fallback={<div role="status" className="fixed inset-0 z-50 grid place-items-center bg-brand-dark-navy text-white">{copy("Caricamento rivista…", "Loading magazine…")}</div>}><FullIssueReader issue={issue} access={access} onClose={()=>onOpenChange(false)} onExpired={()=>{setFull(false);setAccess(null);setIndex(gateIndex)}}/></Suspense>

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-brand-dark-navy/90 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col text-white focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        >
          <header className="flex items-center justify-between gap-4 px-4 sm:px-8 py-4">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wider text-white/60">{copy("Infosfera · Anteprima", "Infosfera · Preview")}</p>
              <p className="truncate text-sm sm:text-base">{issue.label}</p>
            </div>
            <Dialog.Close className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition-colors">
              <X className="size-5" />
              <span className="sr-only">{copy("Chiudi", "Close")}</span>
            </Dialog.Close>
          </header>

          <div className="flex-1 min-h-0 flex items-center justify-center gap-3 sm:gap-6 px-4 sm:px-6 pb-2">
            <div className="hidden sm:block">
              <ArrowButton direction="prev" onClick={() => go(-1)} disabled={index === 0} />
            </div>

            <div
              onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
              onTouchEnd={(e) => {
                // Con lo zoom attivo il dito serve a spostarsi nella pagina, non a sfogliare
                if (touchX === null || atGate || zoom > 1) return
                const dx = e.changedTouches[0].clientX - touchX
                if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
                setTouchX(null)
              }}
              className="flex-1 min-w-0 h-full flex items-center justify-center">
              {atGate ? (
                <div className="w-full max-w-[520px] max-h-full overflow-y-auto rounded-[24px] sm:rounded-[36px] bg-brand-surface px-5 py-6 sm:p-10 [@media(max-height:700px)]:py-4 text-brand-dark-navy shadow-[0_30px_60px_rgba(0,0,0,0.35)]">
                  {checking ? <><Dialog.Title className="sr-only">{copy("Accesso Infosfera", "Infosfera access")}</Dialog.Title><p role="status">{copy("Verifica accesso…", "Checking access…")}</p></> : access ? (
                    <DownloadPanel issue={issue} access={access} onRead={()=>setFull(true)} />
                  ) : (
                    <LeadForm issue={issue} onUnlocked={setAccess} />
                  )}
                </div>
              ) : (
                <>
                  <Dialog.Title className="sr-only">
                    {copy("Anteprima Infosfera ", "Infosfera preview ")}{issue.label}, {pageLabel.toLowerCase()}
                  </Dialog.Title>
                  <div
                    ref={viewportRef}
                    onPointerDown={(e) => {
                      const el = e.currentTarget
                      if (zoom === 1 || e.pointerType !== 'mouse') return
                      drag.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop }
                      el.setPointerCapture(e.pointerId)
                    }}
                    onPointerMove={(e) => {
                      const el = e.currentTarget
                      if (!drag.current) return
                      el.scrollLeft = drag.current.left - (e.clientX - drag.current.x)
                      el.scrollTop = drag.current.top - (e.clientY - drag.current.y)
                    }}
                    onPointerUp={() => (drag.current = null)}
                    onPointerCancel={() => (drag.current = null)}
                    className={cn(
                      'h-full w-full overflow-auto overscroll-contain [scrollbar-width:thin]',
                      zoom > 1 && 'cursor-grab active:cursor-grabbing select-none',
                    )}
                  >
                    {/* min-w/min-h centrano la pagina finché è più piccola dell'area, poi si scorre */}
                    <div className="flex min-h-full min-w-full w-max items-center justify-center">
                      {pageHeight > 0 &&
                        current.map((page) => (
                          <img
                            key={page}
                            src={pages[page]}
                            alt={copy(`Pagina ${page + 1}`, `Page ${page + 1}`)}
                            draggable={false}
                            style={{ height: pageHeight, width: Math.floor(pageHeight * PAGE_RATIO) }}
                            className="max-w-none shrink-0 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
                          />
                        ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="hidden sm:block">
              <ArrowButton direction="next" onClick={() => go(1)} disabled={atGate} />
            </div>
          </div>

          <footer className="flex items-center justify-between gap-3 px-4 pt-2 pb-4 sm:justify-center text-center text-xs sm:text-sm text-white/70">
            <div className="sm:hidden">
              <ArrowButton direction="prev" onClick={() => go(-1)} disabled={index === 0} />
            </div>
            <div className="flex flex-col items-center gap-2">
              {!atGate && <ZoomControls zoomIndex={zoomIndex} onChange={setZoom} />}
              <p>
                {pageLabel}
                {!atGate && index === gateIndex - 1 && (
                  <span className="block sm:inline sm:ml-2 text-white">
                    <span className="hidden sm:inline">· </span>{copy("Vai avanti per sfogliare o scaricare il numero completo", "Continue to browse or download the full issue")}</span>
                )}
              </p>
            </div>
            <div className="sm:hidden">
              <ArrowButton direction="next" onClick={() => go(1)} disabled={atGate} />
            </div>
          </footer>

          {/* Precarica la vista successiva */}
          <div hidden>
            {views[index + 1]?.map((page) => <img key={page} src={pages[page]} alt="" />)}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
