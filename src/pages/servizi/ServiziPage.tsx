import { useContactRequest } from '@/lib/useContactRequest'
import { useEffect, useRef, useState } from 'react'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'
import { Sectors } from '@/components/sections/Sectors'
import { Services } from '@/components/sections/Services'

const VALUE_ITEMS = [
  {
    icon: '/assets/servizi/maturita.svg',
    text: 'Conoscere il proprio livello di maturità digitale',
  },
  {
    icon: '/assets/servizi/finanziamenti.svg',
    text: 'Accedere a competenze e finanziamenti',
  },
  {
    icon: '/assets/servizi/strategie.svg',
    text: "Definire strategie e priorità d'investimento",
  },
  {
    icon: '/assets/servizi/competenze-chiave.svg',
    text: 'Formare persone e team su competenze chiave',
  },
  {
    icon: '/assets/servizi/sperimentazione.svg',
    text: 'Sperimentare nuove tecnologie senza rischi',
  },
  {
    icon: '/assets/servizi/sostenibilita.svg',
    text: 'Diventare più competitive e sostenibili nel lungo periodo',
  },
]

// \u00a0 tiene la & attaccata alla parola precedente quando l'etichetta va a capo
const KPI_ITEMS = [
  {
    label: 'Digital Transformation & Innovation Advisory',
    value: '+740',
    caption: 'Servizi erogati',
  },
  {
    label: 'Awareness\u00a0& Training',
    sublabel: 'Formazione',
    value: '19',
    caption: 'Aziende partecipanti',
  },
  {
    label: 'Networking\u00a0& Community',
    value: '2000',
    caption: 'Aziende coinvolte',
  },
  {
    label: 'Start Up\u00a0& Open Innovation',
    value: '43',
    caption: 'Aziende partecipanti a\npercorsi di innovazione\naperta ed accelerazione',
  },
]

const JOURNEY_STEPS = [
  {
    title: '1. Analisi e orientamento',
    intro:
      "Supporto alle imprese nella definizione e implementazione di strategie di trasformazione digitale, inclusi assessment di maturità, reingegnerizzazione dei processi, identificazione di casi d'uso innovativi e adozione di tecnologie avanzate.",
    bullets: [
      "Assessment della maturità digitale: analizziamo processi, tecnologie e competenze per identificare il livello di digitalizzazione dell'impresa e individuare i principali gap da colmare.",
      "Roadmap di trasformazione: traduciamo i risultati dell'assessment in un piano operativo, con priorità, investimenti e azioni concrete per ogni area aziendale.",
      'Check-up di sicurezza informatica e piani di miglioramento per proteggere dati, infrastrutture e processi.',
      "Supporto nella transizione verde e digitale, integrando innovazione tecnologica e sostenibilità ambientale.",
    ],
    objective:
      "fornire una fotografia chiara della situazione aziendale e una direzione concreta di sviluppo digitale, garantendo un percorso di innovazione graduale, sicuro, resiliente e responsabile.",
  },
  {
    title: '2. Innovation Advisory',
    intro:
      'Supportiamo le imprese nella guida al cambiamento dalla fase strategica ai piani di implementazione operativi, controllando e monitorando gli stati avanzamento lavoro.',
    bullets: [
      "Progettazione e consulenza tecnica: affianchiamo l'impresa nella definizione dei progetti di digitalizzazione (es. automazione, IoT, AI, e-commerce, gestione dati).",
      'Sperimentazione e test: con il supporto dei Competence Center, delle università e di tutti i partner, permettiamo alle imprese di testare nuove tecnologie in ambienti sicuri prima dell\'investimento.',
      'Sviluppo di progetti pilota (Proof of Concept): con il supporto della nostra rete partenariale realizziamo prototipi e sperimentazioni su processi o prodotti digitali.',
    ],
    objective: 'trasformare le idee in soluzioni concrete e sostenibili, con risultati misurabili.',
  },
  {
    title: '3. Incentivi e opportunità',
    intro: 'Supportiamo le imprese che vogliono sviluppare nuovi progetti aziendali nella:',
    bullets: [
      'Ricerca di finanziamenti e bandi (regionali, nazionali, europei, PNRR).',
      'Assistenza nella candidatura e predisposizione della documentazione tecnica necessaria.',
      'Scouting tra i progetti della rete Confindustria e le opportunità di accesso ad agevolazioni attive rese disponibili da parte di partner finanziari per agevolare investimenti in innovazione.',
    ],
    objective: "facilitare l'accesso a risorse economiche per rendere realizzabili i progetti di digitalizzazione.",
  },
  {
    title: '4. Awareness & Training',
    intro:
      "Attività di informazione, sensibilizzazione e diffusione dei temi legati all'innovazione tecnologica. Attività di formazione finalizzate ad accrescere la cultura digitale, sviluppare competenze tecniche e manageriali e favorire l'adozione consapevole dell'innovazione tecnologica. Il Campania DIH è in grado di pianificare e programmare sulla base delle esigenze delle imprese:",
    bullets: [
      'Corsi e workshop tematici su tecnologie abilitanti (AI, Cloud, Big Data, Additive Manufacturing, Cybersecurity).',
      'Percorsi di upskilling e reskilling per imprenditori, manager e dipendenti.',
      'Laboratori esperienziali e visite dimostrative presso aziende e centri tecnologici.',
      "L'attività di awareness si sostanzia anche attraverso «sportelli tematici» (es. NIS2).",
    ],
    objective: 'accrescere la cultura digitale e preparare imprenditori, dirigenti e dipendenti al cambiamento digitale.',
  },
  {
    title: '5. Networking & Community',
    intro:
      "Sviluppo e gestione della Community digitale Innova.CO che aggrega soci e technology solution provider, volta a favorire la collaborazione tra gli attori dell'ecosistema e a facilitare la generazione di valore e le opportunità commerciali attraverso business matching. L'innovazione collaborativa viene agevolata attraverso:",
    bullets: [
      "Connessione con l'ecosistema dell'innovazione: università, startup, centri di ricerca, fornitori tecnologici.",
      'Creazione di partenariati per progetti di ricerca e sviluppo.',
      'Organizzazione di seminari, webinar o meeting tematici per favorire lo scambio di esperienze e buone pratiche.',
    ],
    objective: "far crescere l'impresa all'interno di un ecosistema innovativo, aperto e competitivo.",
  },
  {
    title: '6. Start up & Open Innovation',
    intro:
      'Sviluppo e gestione di percorsi di accompagnamento, mentoring e valorizzazione delle iniziative imprenditoriali. Promozione e organizzazione di iniziative di Open Innovation e matchmaking tra startup, PMI innovative, spinoff, centri di ricerca e grandi player industriali per favorire il technology transfer.',
    bullets: [],
    objective:
      "supportare la nascita e la scalabilità di nuove idee imprenditoriali, accelerando al contempo la transizione tecnologica e digitale delle imprese partner attraverso l'adozione strategica di soluzioni innovative.",
  },
]

export function ServiziPage() {
  const [activeStep, updateActiveStep] = useState(0)
  const [stepExpanded, setStepExpanded] = useState(false)
  const [stepTruncated, setStepTruncated] = useState(false)
  const stepContentRef = useRef<HTMLDivElement | null>(null)

  const setActiveStep = (next: number | ((previous: number) => number)) => {
    setStepExpanded(false)
    updateActiveStep(next)
  }

  useEffect(() => {
    const el = stepContentRef.current
    if (!el) return
    const raf = requestAnimationFrame(() => {
      setStepTruncated(el.scrollHeight > el.clientHeight + 2)
    })
    return () => cancelAnimationFrame(raf)
  }, [activeStep])

  const [formData, setFormData] = useState({
    lastName: '',
    firstName: '',
    email: '',
    phone: '',
    message: '',
  })

  const { send, sending, error } = useContactRequest('servizio')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!await send(formData)) return
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setFormData({
        lastName: '',
        firstName: '',
        email: '',
        phone: '',
        message: '',
      })
    }, 3000)
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible')
            obs.unobserve(entry.target)
          }
        })
      },
      { root: null, rootMargin: '0px', threshold: 0.1 },
    )

    const elements = document.querySelectorAll('.reveal-element')
    elements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined' || window.location.hash !== '#contatti') return

    const scrollToContact = () => {
      document.getElementById('contatti')?.scrollIntoView({ block: 'start' })
    }

    scrollToContact()
    window.addEventListener('load', scrollToContact)
    const timeout = window.setTimeout(scrollToContact, 600)

    return () => {
      window.removeEventListener('load', scrollToContact)
      window.clearTimeout(timeout)
    }
  }, [])

  return (
    <>
      <Navbar />

      <main
        className="flex-grow relative bg-cover bg-top bg-no-repeat bg-brand-surface"
        style={{ backgroundImage: "url('/assets/sfondo.svg')" }}
      >
        {/* 1. Hero */}
        <div className="relative pt-32 sm:pt-36 pb-20 sm:pb-28">
          <div
            className="absolute inset-0 bg-white/20 pointer-events-none"
            style={{
              WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 85%, transparent 100%)',
              maskImage: 'linear-gradient(to bottom, black 0%, black 85%, transparent 100%)',
            }}
          />
          <div className="container-page relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center reveal-element">
              <div>
                <h1 className="text-balance text-[30px] sm:text-4xl lg:text-[40px] font-light text-brand-navy leading-[1.25] tracking-tight mb-6">
                  Un facilitatore di innovazione che connette il sistema produttivo con
                  l'ecosistema della ricerca, della tecnologia, dei finanziamenti e delle Istituzioni.
                </h1>
                <p className="text-sm sm:text-base text-brand-dark-navy/80 leading-relaxed font-normal">
                  Il Campania DIH supporta la crescita digitale delle imprese affiancandole{' '}
                  <strong>in tutte le fasi del percorso di innovazione e trasformazione digitale</strong>
                </p>
              </div>
              <div className="rounded-[20px] overflow-hidden shadow-neumorphic aspect-[4/3]">
                <img
                  src="/assets/foto_1.jpg"
                  alt="Trasformazione digitale"
                  className="w-full h-full object-cover block"
                />
              </div>
            </div>

            {/* KPI */}
            <div className="mt-16 sm:mt-20 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 xl:gap-4 reveal-element">
              {KPI_ITEMS.map((kpi) => (
                <div
                  key={kpi.label}
                  className="kpi-card flex items-center justify-between gap-5 xl:gap-4 rounded-[20px] bg-brand-ice/40 px-5 xl:px-4 py-3.5 shadow-[-5px_-5px_14px_rgba(255,255,255,1),8px_8px_24px_rgba(164,177,188,0.6)]"
                >
                  <div className="kpi-label flex-1">
                    <p className="text-[15px] min-[360px]:text-base min-[400px]:text-[17px] xl:text-base font-semibold text-brand-navy leading-snug">{kpi.label}</p>
                    {kpi.sublabel && (
                      <p className="mt-1.5 text-[15px] min-[360px]:text-base min-[400px]:text-[17px] xl:text-base font-medium text-brand-navy leading-snug">{kpi.sublabel}</p>
                    )}
                  </div>
                  <div className="kpi-value text-right">
                    <p className="text-[2rem] min-[360px]:text-4xl min-[400px]:text-[2.75rem] xl:text-4xl font-medium text-brand-light-blue leading-none tracking-tight tabular-nums">
                      {kpi.value}
                    </p>
                    <p className="mt-1.5 text-xs text-brand-dark-navy/80 leading-tight whitespace-pre-line xl:whitespace-pre">{kpi.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 2. I nostri servizi (riuso della sezione homepage) */}
        <div className="reveal-element">
          <Services />
        </div>

        {/* 3. Il nostro percorso di innovazione digitale */}
        <div className="container-page relative z-10 py-20 sm:py-28">
          <h2 className="text-3xl md:text-[42px] font-light text-brand-navy mb-10 sm:mb-14 tracking-tight reveal-element">
            Il nostro percorso di
            <br />
            innovazione digitale
          </h2>

          {/* Mobile: single collapsible card + nav buttons outside */}
          <div className="lg:hidden reveal-element">
            {(() => {
              const step = JOURNEY_STEPS[activeStep]
              const stepHasBullets = step.bullets.length > 0
              const stepHasContent = Boolean(step.intro) || stepHasBullets
              const previewText = [
                step.intro,
                ...step.bullets,
                step.objective && `Obiettivo: ${step.objective}`,
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <div className="shadow-box flex flex-col">
                  <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-6 tracking-tight leading-tight">
                    {step.title}
                  </h3>

                  {stepHasContent ? (
                    stepExpanded ? (
                      <div>
                        {step.intro && (
                          <p className="text-sm text-brand-dark-navy/85 leading-relaxed mb-6">
                            {step.intro}
                          </p>
                        )}
                        {stepHasBullets && (
                          <ul className="flex flex-col gap-3 mb-6 list-none p-0 m-0">
                            {step.bullets.map((bullet, i) => (
                              <li key={i} className="flex gap-2 text-sm text-brand-dark-navy/85 leading-relaxed">
                                <span aria-hidden="true">•</span>
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {step.objective && (
                          <p className="text-sm text-brand-dark-navy/85 leading-relaxed mb-8">
                            <strong>Obiettivo:</strong> {step.objective}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p ref={stepContentRef} className="line-clamp-[9] text-sm text-brand-dark-navy/85 leading-relaxed mb-2">
                        {previewText}
                      </p>
                    )
                  ) : (
                    <p className="text-sm text-brand-dark-navy/50 italic leading-relaxed mb-8">
                      Contenuti in arrivo.
                    </p>
                  )}

                  {stepTruncated && (
                    <button
                      type="button"
                      onClick={() => setStepExpanded((v) => !v)}
                      className="mt-2 self-end inline-flex items-center gap-2 text-brand-navy font-semibold text-sm"
                    >
                      {stepExpanded ? 'Mostra meno' : 'Leggi tutto'}
                      <span className="flex items-center justify-center size-9 rounded-full bg-brand-ice shrink-0 shadow-[0_4px_15px_rgba(0,25,51,0.08)]">
                        <img
                          src={stepExpanded ? '/assets/icon_minus.svg' : '/assets/icon_plus.svg'}
                          alt=""
                          className="size-5"
                        />
                      </span>
                    </button>
                  )}
                </div>
              )
            })()}

            <div className="mt-4 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                disabled={activeStep === 0}
                className={`font-semibold text-brand-navy px-7 py-3.5 rounded-[12px] transition-all duration-300 ${
                  activeStep === 0
                    ? 'bg-brand-ice/40 shadow-[-3px_-3px_10px_rgba(255,255,255,0.5),4px_4px_12px_rgba(164,177,188,0.25)] opacity-40 cursor-not-allowed'
                    : 'bg-brand-ice shadow-[-6px_-6px_16px_rgba(255,255,255,0.9),8px_8px_20px_rgba(164,177,188,0.55)] hover:-translate-y-0.5'
                }`}
              >
                ← Indietro
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveStep((s) => Math.min(JOURNEY_STEPS.length - 1, s + 1))
                }
                disabled={activeStep === JOURNEY_STEPS.length - 1}
                className={`font-semibold text-brand-navy px-7 py-3.5 rounded-[12px] transition-all duration-300 ${
                  activeStep === JOURNEY_STEPS.length - 1
                    ? 'bg-brand-ice/40 shadow-[-3px_-3px_10px_rgba(255,255,255,0.5),4px_4px_12px_rgba(164,177,188,0.25)] opacity-40 cursor-not-allowed'
                    : 'bg-brand-ice shadow-[-6px_-6px_16px_rgba(255,255,255,0.9),8px_8px_20px_rgba(164,177,188,0.55)] hover:-translate-y-0.5'
                }`}
              >
                Avanti →
              </button>
            </div>
          </div>

          {/* Desktop/tablet: step list + fixed-height content, unchanged */}
          <div className="hidden lg:grid grid-cols-[320px_1fr] gap-8 items-stretch reveal-element">
            <div className="flex shadow-box !p-6 flex-col gap-1">
              {JOURNEY_STEPS.map((s, index) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  className={`text-left px-3 py-3 rounded-lg transition-colors duration-200 flex items-center gap-2 ${
                    index === activeStep
                      ? 'text-brand-navy font-medium'
                      : 'text-brand-dark-navy/35 hover:text-brand-dark-navy/60'
                  }`}
                >
                  {s.title}
                  {index === activeStep && <span aria-hidden="true">↗</span>}
                </button>
              ))}
            </div>

            <div className="shadow-box flex flex-col">
              <div className="grid">
                {JOURNEY_STEPS.map((s, index) => {
                  const stepHasBullets = s.bullets.length > 0
                  const stepHasContent = Boolean(s.intro) || stepHasBullets
                  const isActiveStep = index === activeStep
                  return (
                    <div
                      key={s.title}
                      aria-hidden={!isActiveStep}
                      className={`col-start-1 row-start-1 ${
                        isActiveStep ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
                      }`}
                    >
                      <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-6 tracking-tight leading-tight">
                        {s.title}
                      </h3>

                      {stepHasContent ? (
                        <>
                          {s.intro && (
                            <p className="text-base text-brand-dark-navy/85 leading-relaxed mb-6">
                              {s.intro}
                            </p>
                          )}
                          {stepHasBullets && (
                            <ul className="flex flex-col gap-3 mb-6 list-none p-0 m-0">
                              {s.bullets.map((bullet, i) => (
                                <li key={i} className="flex gap-2 text-base text-brand-dark-navy/85 leading-relaxed">
                                  <span aria-hidden="true">•</span>
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {s.objective && (
                            <p className="text-base text-brand-dark-navy/85 leading-relaxed mb-8">
                              <strong>Obiettivo:</strong> {s.objective}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-base text-brand-dark-navy/50 italic leading-relaxed mb-8">
                          Contenuti in arrivo.
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="mt-auto flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                  disabled={activeStep === 0}
                  className={`font-semibold text-brand-navy px-7 py-3.5 rounded-[12px] transition-all duration-300 ${
                    activeStep === 0
                      ? 'bg-brand-ice/40 shadow-[-3px_-3px_10px_rgba(255,255,255,0.5),4px_4px_12px_rgba(164,177,188,0.25)] opacity-40 cursor-not-allowed'
                      : 'bg-brand-ice shadow-[-6px_-6px_16px_rgba(255,255,255,0.9),8px_8px_20px_rgba(164,177,188,0.55)] hover:-translate-y-0.5'
                  }`}
                >
                  ← Indietro
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveStep((s) => Math.min(JOURNEY_STEPS.length - 1, s + 1))
                  }
                  disabled={activeStep === JOURNEY_STEPS.length - 1}
                  className={`font-semibold text-brand-navy px-7 py-3.5 rounded-[12px] transition-all duration-300 ${
                    activeStep === JOURNEY_STEPS.length - 1
                      ? 'bg-brand-ice/40 shadow-[-3px_-3px_10px_rgba(255,255,255,0.5),4px_4px_12px_rgba(164,177,188,0.25)] opacity-40 cursor-not-allowed'
                      : 'bg-brand-ice shadow-[-6px_-6px_16px_rgba(255,255,255,0.9),8px_8px_20px_rgba(164,177,188,0.55)] hover:-translate-y-0.5'
                  }`}
                >
                  Avanti →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Il valore per le imprese */}
        <div
          className="w-full relative overflow-hidden reveal-element"
          style={{
            background: 'linear-gradient(120deg, #001933 0%, #013167 55%, color-mix(in srgb, #013167 55%, #8ebef7) 100%)',
          }}
        >
          <div className="container-page relative z-10 py-20 sm:py-24">
            <h2 className="text-3xl md:text-[42px] font-light text-brand-light-blue/90 mb-3 tracking-tight">
              Il valore per le imprese
            </h2>
            <p className="text-sm sm:text-base text-white/70 mb-12 sm:mb-16">
              Grazie alla rete del Campania DIH, le aziende possono:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-10 sm:gap-y-14">
              {VALUE_ITEMS.map((item) => (
                <div key={item.text} className="flex items-center gap-5">
                  <img src={item.icon} alt="" aria-hidden="true" className="size-14 sm:size-16 shrink-0" />
                  <p className="text-sm sm:text-base text-white/90 leading-snug font-normal">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5. In quali settori opera? */}
        <div className="container-page relative z-10 py-20 sm:py-24">
          <div className="reveal-element">
            <Sectors />
          </div>
        </div>

        {/* 6. Pronto per iniziare */}
        <div id="contatti" className="w-full relative sm:bg-[url('/assets/sfondo_form.png')] sm:bg-cover sm:bg-center mt-20 lg:mt-28 pt-20 pb-0 sm:pb-20 reveal-element scroll-mt-28">
          <div className="container-page relative z-10">
            <div className="-mx-8 sm:mx-auto sm:max-w-[920px] rounded-none sm:rounded-[20px] p-8 sm:p-12 text-white shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative overflow-hidden backdrop-blur-[3px] glass-stroke-container bg-[url('/assets/sfondo_contatti_mobile.png')] bg-cover bg-center sm:bg-none">

              {/* Ambient inner glow */}
              <div className="absolute -top-40 -right-40 size-80 bg-brand-light-blue/10 rounded-full blur-[80px] pointer-events-none" />

              <div className="relative z-10 text-center mb-8">
                <h2 className="text-[34px] leading-[1.1] sm:leading-normal font-light mb-2 text-white tracking-tight">
                  Pronto per iniziare?
                </h2>
                <p className="text-sm sm:text-base text-brand-light-blue/80 font-normal">
                  Compila il form per richiedere informazioni
                </p>
              </div>

              {submitted ? (
                <div className="text-center py-12 flex flex-col items-center justify-center">
                  <div className="size-16 rounded-full bg-brand-light-blue/20 flex items-center justify-center mb-4 border border-brand-light-blue/40">
                    <svg className="size-8 text-brand-light-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-semibold mb-2">Richiesta Inviata!</h3>
                  <p className="text-brand-light-blue/80">Grazie, ti contatteremo il prima possibile per fissare l'assessment.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                  {error && <p role="alert">{error}</p>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col glass-stroke-input-wrapper">
                      <input
                        type="text"
                        placeholder="First Name"
                        required
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        className="w-full glass-stroke-input rounded-[12px] px-5 py-3.5 text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-brand-light-blue transition-colors text-sm"
                      />
                    </div>
                    <div className="flex flex-col glass-stroke-input-wrapper">
                      <input
                        type="text"
                        placeholder="Last Name"
                        required
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        className="w-full glass-stroke-input rounded-[12px] px-5 py-3.5 text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-brand-light-blue transition-colors text-sm"
                      />
                    </div>
                  </div>

                  <div className="glass-stroke-input-wrapper">
                    <input
                      type="email"
                      placeholder="Email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full glass-stroke-input rounded-[12px] px-5 py-3.5 text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-brand-light-blue transition-colors text-sm"
                    />
                  </div>

                  <div className="glass-stroke-input-wrapper">
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full glass-stroke-input rounded-[12px] px-5 py-3.5 text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-brand-light-blue transition-colors text-sm"
                    />
                  </div>

                  <div className="glass-stroke-input-wrapper">
                    <textarea
                      placeholder="Message"
                      rows={6}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full block glass-stroke-input rounded-[12px] px-5 py-3.5 text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-brand-light-blue transition-colors text-sm resize-none"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit" disabled={sending}
                      className="w-full bg-brand-navy text-white hover:bg-brand-light-blue hover:text-brand-dark-navy transition-all duration-300 font-semibold py-4 rounded-[12px] shadow-[0_4px_15px_rgba(0,0,0,0.2)] hover:-translate-y-0.5 border border-white/10 cursor-pointer"
                    >
                      Invia Richiesta
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}
