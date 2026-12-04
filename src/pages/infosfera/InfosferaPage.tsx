import { copy } from '../../i18n/copy'
import { useEffect, useRef, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'
import { cn } from '@/lib/utils'
import { InfosferaReader } from './InfosferaReader'
import { EDITORIAL_TEAM, LATEST_ISSUE, PAST_ISSUES, type InfosferaIssue } from './infosferaData'

const REASONS = [
  {
    title: copy('Scenari e trend futuri', "Future scenarios and trends"),
    text: copy("Anticipa le tendenze tecnologiche,|dall'Intelligenza Artificiale all'Industria 5.0, per aiutare le imprese a pianificare investimenti a lungo termine.", "Explore technology trends,|from artificial intelligence to Industry 5.0, to help your business plan long-term investments."),
  },
  {
    title: copy('Casi di successo reali', "Real-world success stories"),
    text: copy('Testimonianze dirette di aziende che hanno trasformato il proprio modello di business grazie alle tecnologie digitali.', "Hear directly from businesses that have used digital technologies to transform how they work."),
  },
  {
    title: copy('Approccio multidisciplinare', "A multidisciplinary perspective"),
    text: copy('Unisce divulgazione scientifica e visione umanistica, offrendo chiavi di lettura per interpretare il cambiamento.', "Science writing meets the humanities to offer different perspectives on change."),
  },
  {
    title: copy("Connessione con l'Europa", "Connections across Europe"),
    text: copy('Una finestra privilegiata su esperienze, opportunità, bandi e linee guida delle politiche UE e della rete europea degli EDIH per la digitalizzazione delle PMI.', "Explore European experiences, opportunities, funding calls and EU policy guidance, with insights from the European Digital Innovation Hubs network for SME digitalisation."),
  },
]

const GLASS_CARD =
  'bg-white/40 backdrop-blur-md border border-white/70 shadow-[0_15px_40px_rgba(1,49,103,0.12)]'

function SfogliaButton({ issue, variant = 'primary' }: { issue: InfosferaIssue; variant?: 'primary' | 'soft' }) {
  const [readerOpen, setReaderOpen] = useState(false)
  const className = cn(
    'inline-flex items-center justify-center font-semibold rounded-[12px] no-underline transition-all duration-300 hover:-translate-y-0.5 cursor-pointer',
    variant === 'primary'
      ? 'bg-brand-navy hover:bg-brand-dark-navy text-white text-base px-10 py-3 shadow-[0_6px_16px_rgba(1,49,103,0.35)] hover:shadow-[0_10px_22px_rgba(1,49,103,0.4)]'
      : 'bg-brand-ice text-brand-dark-navy text-base px-6 py-2.5 shadow-[0_4px_10px_rgba(1,49,103,0.18)] hover:shadow-[0_6px_16px_rgba(1,49,103,0.25)]',
  )

  return (
    <>
      <button type="button" onClick={() => setReaderOpen(true)} className={className}>
        {copy("Sfoglia", "Browse")}
      </button>
      {readerOpen && <InfosferaReader issue={issue} open onOpenChange={setReaderOpen} />}
    </>
  )
}

function LatestIssueBox({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-[20px] px-6 py-5 max-w-[560px]',
        GLASS_CARD,
        className,
      )}
    >
      <div>
        <p className="text-xs font-medium text-brand-navy/70">{copy("Ultimo numero", "Latest issue")}</p>
        <p className="mt-1 text-[15px] text-brand-navy">{LATEST_ISSUE.label}</p>
      </div>
      <SfogliaButton issue={LATEST_ISSUE} />
    </div>
  )
}

function PastIssueCard({ issue }: { issue: InfosferaIssue }) {
  // Desktop: autori aperti/chiusi con "Tra gli autori".
  // Mobile: descrizione ridotta a due righe e autori nascosti finché non si preme "Leggi tutto".
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const listId = `autori-${issue.id}`
  const detailsId = `dettagli-${issue.id}`

  // Da telefono copertina, testi e pulsante sono centrati nella pagina
  return (
    <article className="flex flex-col items-center text-center sm:items-start sm:text-left w-full max-w-[260px] sm:max-w-[240px] mx-auto reveal-element">
      <img
        src={issue.cover}
        alt={copy(`Copertina Infosfera ${issue.label}`, `Infosfera cover, ${issue.label}`)}
        loading="lazy"
        // Copertine intere, con le loro proporzioni: quelle dei numeri passati non sono tutte uguali.
        // Da telefono la copertina si rimpicciolisce per far stare in una schermata copertina, testi, "Sfoglia" e pallini
        className="w-auto max-w-full h-auto max-h-[clamp(180px,calc(100svh-430px),300px)] sm:w-full sm:max-h-none shadow-[0_10px_30px_rgba(1,49,103,0.25)]"
      />
      <p className="mt-4 sm:mt-5 text-sm font-light text-brand-navy">{issue.label}</p>
      <h3 className="mt-1 text-lg font-medium text-brand-navy leading-snug">{issue.title}</h3>
      <div id={detailsId} className="w-full">
        {issue.description && (
          <p
            className={cn(
              'mt-3 text-sm text-brand-dark-navy/80 leading-relaxed sm:line-clamp-none',
              !expanded && 'line-clamp-2',
            )}
          >
            {issue.description}
          </p>
        )}
        {issue.authors?.length ? (
          <>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={listId}
              onClick={() => setOpen((v) => !v)}
              className="mt-3 hidden sm:inline-flex items-center gap-3 text-xs text-brand-navy/80 hover:text-brand-navy cursor-pointer"
            >
              {copy("Tra gli autori", "Contributors")}
              <span className="inline-flex size-6 items-center justify-center rounded-full bg-white/60 border border-white shadow-[0_2px_6px_rgba(1,49,103,0.15)]">
                <ChevronRight className={cn('size-3.5 transition-transform duration-300', open && 'rotate-90')} />
              </span>
            </button>
            {/* Su mobile, a testo espanso, un titoletto prende il posto del pulsante */}
            <p className={cn('mt-4 text-xs font-medium text-brand-navy sm:hidden', !expanded && 'hidden')}>
              {copy("Tra gli autori", "Contributors")}
            </p>
            <ul
              id={listId}
              className={cn(
                'mt-3 space-y-1.5 text-left text-xs text-brand-navy/80 leading-snug list-disc pl-4 marker:text-brand-navy/50',
                expanded ? 'block' : 'hidden',
                open ? 'sm:block' : 'sm:hidden',
              )}
            >
              {issue.authors.map((author) => (
                <li key={author.name}>
                  <span className="font-semibold text-brand-navy">{author.name}</span> – {author.role}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
      {(issue.description || issue.authors?.length) && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded((v) => !v)}
          className="sm:hidden mt-3 inline-flex items-center gap-3 text-xs font-medium text-brand-navy cursor-pointer"
        >
          {expanded ? copy('Mostra meno', "Show less") : copy('Leggi tutto', "Read more")}
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-white/60 border border-white shadow-[0_2px_6px_rgba(1,49,103,0.15)]">
            <ChevronRight className={cn('size-3.5 transition-transform duration-300', expanded ? '-rotate-90' : 'rotate-90')} />
          </span>
        </button>
      )}
      <div className="mt-4 sm:mt-5">
        <SfogliaButton issue={issue} variant="soft" />
      </div>
    </article>
  )
}

/** Su mobile i numeri precedenti scorrono uno alla volta, al centro (scroll-snap); da sm in su sono una griglia */
function PastIssuesSlider() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  const onScroll = () => {
    const track = trackRef.current
    if (!track || !track.firstElementChild) return
    setActive(Math.round(track.scrollLeft / track.clientWidth))
  }

  const goTo = (i: number) => {
    const track = trackRef.current
    if (track) track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' })
  }

  return (
    <>
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="mt-8 -mx-8 pt-4 pb-5 flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-14 sm:mx-0 sm:px-0 sm:py-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-14 sm:overflow-visible items-start"
      >
        {PAST_ISSUES.map((issue) => (
          <div key={issue.id} className="snap-center shrink-0 w-full px-8 sm:px-0 sm:w-auto">
            <PastIssueCard issue={issue} />
          </div>
        ))}
      </div>
      <div className="sm:hidden mt-3 flex justify-center gap-2">
        {PAST_ISSUES.map((issue, i) => (
          <button
            key={issue.id}
            type="button"
            onClick={() => goTo(i)}
            aria-label={copy(`Vai al numero ${i + 1}`, `Go to issue ${i + 1}`)}
            className={cn(
              'h-2 rounded-full transition-all duration-300 cursor-pointer',
              i === active ? 'w-6 bg-brand-navy' : 'w-2 bg-brand-navy/25',
            )}
          />
        ))}
      </div>
    </>
  )
}

export function InfosferaPage() {
  const [coverOpen, setCoverOpen] = useState(false)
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
    <>
      <Navbar />

      <main className="flex-grow relative pt-32 sm:pt-40 pb-24 overflow-hidden">
        {/* Hero */}
        <section className="container-page grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-12 lg:gap-16 items-center">
          <div className="reveal-element lg:mb-24">
            <p className="text-base sm:text-lg font-light text-brand-navy/80">{copy("La rivista del Campania DIH", "Campania DIH’s magazine")}</p>
            <h1 className="mt-3 text-[36px] lg:text-[52px] font-light text-brand-navy tracking-tight leading-none">
              Infosfera
            </h1>
            <p className="mt-4 text-base lg:text-xl font-light text-brand-navy leading-snug">
              {copy("La Rivista dell'Innovazione Digitale", "The magazine for digital")}
              <br className="hidden sm:block" />{copy(" e Strategica", " and strategic innovation")}</p>
            <p className="mt-8 text-sm sm:text-base text-brand-dark-navy/80 leading-relaxed max-w-[560px]">
              {copy("Infosfera è la rivista semestrale di approfondimento e divulgazione scientifica sui temi dell'innovazione, della tecnologia e della cultura digitale promossa dal", "Infosfera is a twice-yearly magazine covering research, innovation, technology and digital culture. It is published by")}{' '}
              <strong className="font-semibold text-brand-dark-navy">
                {copy("Campania DIH e strumento dell'European Digital Innovation Hub P.R.I.D.E. e della rete dei Digital Innovation Hub di Confindustria.", "Campania DIH and supports the European Digital Innovation Hub P.R.I.D.E. and Confindustria’s network of Digital Innovation Hubs.")}
              </strong>
            </p>

            <p className="mt-4 max-w-[560px] text-sm sm:text-base text-brand-navy">{copy("Sfoglia liberamente ogni numero fino alla fine dell’editoriale. Per leggere tutte le pagine o scaricare il PDF, lascia nome ed email: l’accesso è gratuito.", "Browse each issue for free up to the end of the editorial. Enter your name and email address to read every page or download the PDF. Access is free. The magazine is published in Italian.")}</p>
            <LatestIssueBox className="hidden lg:flex mt-10" />
          </div>

          <div className="flex flex-col items-center lg:items-end reveal-element reveal-delay-200">
            <div className="relative w-full max-w-[400px]">
              <span className="absolute -top-5 -left-6 z-10 rounded-md bg-brand-navy px-3 py-1.5 text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(1,49,103,0.35)]">
                {copy("Ultimo Numero", "Latest issue")}
              </span>
              <button
                type="button"
                onClick={()=>setCoverOpen(true)}
                className="block transition-transform duration-500 hover:-translate-y-1"
                aria-label={copy(`Sfoglia Infosfera ${LATEST_ISSUE.label}`, `Browse Infosfera ${LATEST_ISSUE.label}`)}
              >
                <img
                  src={LATEST_ISSUE.cover}
                  alt={copy(`Copertina Infosfera ${LATEST_ISSUE.label}: ${LATEST_ISSUE.title}`, `Infosfera cover, ${LATEST_ISSUE.label}: ${LATEST_ISSUE.title}`)}
                  className="w-full aspect-[1061/1501] object-cover shadow-[0_20px_50px_rgba(1,49,103,0.3)]"
                />
              </button>
              {coverOpen && <InfosferaReader issue={LATEST_ISSUE} open onOpenChange={setCoverOpen}/>}
              <LatestIssueBox className="flex lg:hidden mt-8" />
              <dl className="mt-6 text-sm sm:text-base text-brand-navy font-light leading-relaxed">
                {EDITORIAL_TEAM.map((member) => (
                  <div key={member.role}>
                    <dt className="inline">{member.role}: </dt>
                    <dd className="inline font-medium">{member.name}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Un ponte tra ricerca e impresa */}
        <section className="container-page mt-28 sm:mt-36 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 reveal-element">
          <h2 className="text-[34px] lg:text-[44px] font-light text-brand-navy leading-[1.1] tracking-tight">
            {copy("Un ponte tra", "Connecting")}
            <br />{copy(" ricerca scientifica", " scientific research")}<br />{copy(" e impresa", " and business")}</h2>
          <p className="text-base lg:text-xl text-brand-navy leading-relaxed lg:pt-3">
            {copy("Nata per decodificare le complessità della rivoluzione tecnologica e agevolare la comprensione dei nuovi trend dell'innovazione, Infosfera rappresenta un ponte tra la ricerca scientifica avanzata e il tessuto imprenditoriale.", "Infosfera connects scientific research with the needs of businesses. It explains emerging trends and helps readers understand how technological change affects them.")}
          </p>
        </section>

        {/* La nostra mission */}
        <section className="container-page mt-24 sm:mt-28 reveal-element">
          <div
            className={cn(
              'grid grid-cols-1 lg:grid-cols-[0.7fr_1.5fr] gap-6 lg:gap-12 items-center rounded-[20px] px-8 py-10 sm:px-16 sm:py-14',
              GLASS_CARD,
            )}
          >
            <h2 className="text-[34px] lg:text-[44px] font-light text-brand-navy leading-[1.1]">
              {copy("La nostra", "Our")}
              <br className="hidden lg:block" /> mission
            </h2>
            <p className="text-sm sm:text-base text-brand-dark-navy/75 font-light leading-relaxed">
              {copy("In un'epoca in cui i dati e le tecnologie evolvono a ritmo esponenziale, il vero potere risiede nella conoscenza consapevole. La finalità di Infosfera è offrire una bussola per orientarsi nella transizione digitale ed ecologica. Attraverso il contributo di scienziati, economisti, filosofi e imprenditori,", "As data and technologies evolve, understanding their implications becomes essential. Infosfera helps readers navigate the digital and green transitions. Drawing on contributions from scientists, economists, philosophers and entrepreneurs,")}{' '}
              <strong className="font-medium text-brand-dark-navy">
                {copy("la rivista non si limita a raccontare la tecnologia, ma ne analizza gli impatti antropologici, sociali ed economici, promuovendo una cultura dell'innovazione inclusiva e sostenibile.", "the magazine explores technology and its social, economic and anthropological effects, promoting inclusive and sustainable innovation.")}
              </strong>
            </p>
          </div>
        </section>

        {/* Perché leggere Infosfera? — misure dal design a 1512px: card 292×344, gap 20.
            Da computer le card restano come nel design originale (scelta dell'utente), da telefono seguono la scala */}
        <section className="container-page mt-28 sm:mt-32">
          <div className="reveal-element">
            <h2 className="text-[34px] lg:text-[44px] font-light text-brand-navy leading-[1.15]">
              {copy("Perché leggere Infosfera?", "Why read Infosfera?")}
            </h2>
            <p className="mt-[11px] text-base lg:text-[17px] text-brand-navy/85 leading-relaxed lg:leading-[24px] max-w-[660px]">
              {copy("Uno strumento di lavoro, ispirazione e crescita per imprenditori, manager, professionisti e appassionati di cultura digitale. Su ogni numero troverai:", "A work tool, inspiration and growth for entrepreneurs, managers, professionals and digital culture enthusiasts.")}
            </p>
          </div>
          <div className="mt-14 lg:mt-[98px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {REASONS.map((reason, i) => (
              <div
                key={reason.title}
                className={cn(
                  'shadow-neumorphic bg-brand-ice rounded-[20px] lg:rounded-[10px] pl-[30px] pr-[28px] pt-[22px] pb-8 lg:min-h-[344px] reveal-element',
                  `reveal-delay-${(i + 1) * 100}`,
                )}
              >
                <p className="-ml-1.5 text-[72px] font-extralight text-brand-light-blue lg:text-[#6fa3dd] leading-none">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-[21px] h-[52px] flex items-center text-[20.5px] font-semibold text-brand-navy leading-[26px]">
                  {reason.title}
                </h3>
                <p className="mt-[19px] text-sm sm:text-base lg:text-[15.8px] text-brand-navy/85 leading-snug lg:leading-5">
                  {/* "|" = a capo come nel design, solo con le 4 card affiancate */}
                  {reason.text.split('|').map((part, j) => (
                    <span key={j}>
                      {j > 0 && <br className="hidden lg:inline" />}
                      {j > 0 && <span className="lg:hidden"> </span>}
                      {part}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Numeri precedenti */}
        <section className="container-page mt-28 sm:mt-32">
          <h2 className="text-[34px] lg:text-[44px] font-light text-brand-navy tracking-tight reveal-element">
            {copy("Numeri precedenti", "Previous issues")}
          </h2>
          <PastIssuesSlider />
        </section>
      </main>

      <Footer />
    </>
  )
}
