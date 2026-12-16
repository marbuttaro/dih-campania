import { copy } from '../../i18n/copy'
import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'
import { ContactPrefooter } from '@/components/sections/ContactPrefooter'

const MAIN_PROJECTS = [
  {
    logo: '/assets/progetti/pride-cetma.png',
    logoStyle: { maxHeight: '55%' },
    alt: 'EDIH PRIDE-CETMA European Digital Manufacturing South Italy',
    description: (
      <>
        {copy("L'EDIH PRIDE-CETMA European Digital Manufacturing South Italy nasce dall'unione dell'EDIH PRIDE (Campania) e dell'EDIH CETMA-DIHSME (Puglia) e ha il compito di supportare le imprese manifatturiere nell'adozione delle tecnologie di Intelligenza Artificiale e Cyber Security. Opera in tutte le regioni del Mezzogiorno: Campania, Puglia, Basilicata, Calabria, Sicilia e Sardegna, e ha ricevuto il Marchio di eccellenza della Commissione europea STEP Seal.", "EDIH PRIDE-CETMA European Digital Manufacturing South Italy brings together EDIH PRIDE (Campania) and EDIH CETMA-DIHSME (Apulia) to help manufacturers adopt artificial intelligence and cybersecurity technologies. It works across southern Italy, in Campania, Apulia, Basilicata, Calabria, Sicily and Sardinia, and has been awarded the European Commission’s STEP Seal of excellence.")}
      </>
    ),
  },
  {
    logo: '/assets/progetti/pride.svg',
    logoStyle: { maxHeight: '55%' },
    alt: 'eDIH P.R.I.D.E.',
    link: 'https://www.edih-pride.eu/',
    description: (
      <>
        {copy("P.R.I.D.E., Polo Regionale per l'Innovazione Digitale Evoluta, rientra tra i primi tredici European Digital Innovation Hub italiani finanziati dalla Commissione Europea.", "P.R.I.D.E., the Regional Hub for Advanced Digital Innovation, is one of Italy’s first thirteen European Digital Innovation Hubs funded by the European Commission.")}
      </>
    ),
  },
  {
    logo: '/assets/progetti/confin-hub.png',
    alt: 'ConfIN-Hub — Confindustria',
    link: 'https://innovationhub.confindustria.it/',
    description: (
      <>
        {copy("ConfIN‑Hub è il polo nazionale di innovazione digitale promosso da Confindustria e finanziato dal MIMIT – PNRR, al quale il Campania DIH partecipa come spoke del network nazionale dei DIH. Il progetto consente l'erogazione su scala nazionale di servizi standardizzati di assessment digitale, cybersecurity e data readiness, valorizzando un metodo di lavoro comune e rafforzando il coordinamento tra territori, filiere e imprese.", "ConfIN-Hub is Confindustria’s national digital innovation hub, funded by the Ministry of Enterprises and Made in Italy under Italy’s National Recovery and Resilience Plan. Campania DIH participates as a regional hub in the national DIH network. The project provides standardised digital, cybersecurity and data readiness assessments nationwide and strengthens coordination across regions, supply chains and businesses.")}
      </>
    ),
  },
  {
    logo: '/assets/progetti/damas.png',
    alt: 'DAMAS',
    link: 'https://edih-damas.it/',
    description: (
      <>
        {copy("Progetto focalizzato sulla digitalizzazione delle filiere Automotive e Aerospace attraverso l'adozione delle tecnologie High Perfomance Computing e Intelligenza Artificiale. L'iniziativa supporta le imprese attraverso assessment di maturità digitale e definizione di roadmap tecnologiche, favorendo l'adozione di soluzioni avanzate e il trasferimento tecnologico in settori industriali ad alta complessità.", "This project promotes high-performance computing and artificial intelligence in the automotive and aerospace supply chains. Digital maturity assessments and technology roadmaps help businesses adopt advanced solutions and transfer technology in these complex industries.")}
      </>
    ),
  },
  {
    logo: '/assets/progetti/amadih.png',
    alt: 'AMa-DIH',
    description: (
      <>
        {copy("Il progetto AMa-DIH \"Affiancamento Manageriale per i Digital Innovation Hub\" ha avuto l'obiettivo di rafforzare il network dei Digital Innovation Hub di Confindustria grazie all'inserimento nei DIH di figure manageriali qualificate individuate in collaborazione con 4.Manager e Federmanager.", "The AMa-DIH project (Management Support for Digital Innovation Hubs) strengthened Confindustria’s network of Digital Innovation Hubs by bringing in experienced managers identified in collaboration with 4.Manager and Federmanager.")}
      </>
    ),
  },
  {
    logo: '/assets/progetti/digiset-challenge.svg',
    alt: 'Digiset Challenge',
    link: 'https://digisetchallenge.it/',
    description: (
      <>
        {copy("Il Campania DIH, in partnership con l'Unione Industriali Napoli ed Uniservizi, in qualità di capofila del progetto, ha ", "In partnership with Unione Industriali Napoli and Uniservizi, the project coordinator, Campania DIH ")}<strong>{copy("promosso percorsi di upskilling e reskilling", "promoted upskilling and reskilling programmes")}</strong>{copy(", contribuendo al rafforzamento delle competenze digitali dei lavoratori e al miglioramento della capacità di adattamento ai cambiamenti tecnologici.", "that strengthened employees’ digital skills and helped them adapt to technological change.")}</>
    ),
  },
  {
    logo: '/assets/progetti/terranext.png',
    alt: 'TerraNext',
    link: 'https://www.terranextaccelerator.com/',
    description: (
      <>
        {copy("Campania DIH è ", "Campania DIH is a ")}<strong>{copy("partner tecnico scientifico", "technical and scientific partner")}</strong>{copy(" di TERRANEXT. L'acceleratore BioEconomy della Rete Nazionale CDP e Intesa Sanpaolo Innovation Center con la partecipazione di partner come Fondazione con il Sud, con il supporto di Cariplo Factory, l'Università Federico II di Napoli, dedicato alle startup e PMI innovative che offrono soluzioni nei settori della Bio-Economy con attenzione ai segmenti Food & Nutraceutica, Bio-materiali e Agricoltura rigenerativa.", " in TerraNext, a bioeconomy accelerator in the CDP National Network and Intesa Sanpaolo Innovation Center. Its partners include Fondazione con il Sud, with support from Cariplo Factory and the University of Naples Federico II. TerraNext works with start-ups and innovative SMEs in food and nutraceuticals, biomaterials and regenerative agriculture.")}</>
    ),
  },
]

type CollaborationItem = {
  logo?: string
  logoStyle?: CSSProperties
  alt?: string
  title?: string
  link?: string
  description: ReactNode
}

const PARTNERSHIPS: CollaborationItem[] = [
  {
    logo: '/assets/progetti/ict-campus.png',
    logoStyle: { maxHeight: '65%' },
    alt: 'ICT Campus',
    link: 'https://its-ictcampus.com/',
    description: (
      <>
        {copy("Il Campania DIH è socio fondatore della Fondazione \"ICT CAMPUS – ITS ACADEMY\", ovvero l'Istituto Tecnico Superiore per le Tecnologie dell'Informazione e della Comunicazione, che realizza percorsi biennali post diploma nell'Area \"Tecnologie dell'informazione e della comunicazione\".", "Campania DIH is a founding member of ICT CAMPUS – ITS ACADEMY, a higher technical institute offering two-year post-secondary programmes in information and communication technologies.")}
      </>
    ),
  },
  {
    logo: '/assets/progetti/ai-gate-it4lia.png',
    logoStyle: { maxHeight: '75%' },
    alt: 'IT4LIA AI Gate',
    link: 'https://it4lia-aifactory.eu/',
    description: (
      <>
        {copy("Il Campania DIH è ufficialmente AI Gate di IT4LIA AI Factory: fa da ponte tra i bisogni reali di imprese, istituzioni e ricerca e i servizi avanzati dell'AI Factory italiana, portando casi d'uso, dati e competenze dove l'intelligenza artificiale può fare davvero la differenza.", "As an official gateway to the IT4LIA AI Factory, Campania DIH connects businesses, public institutions and researchers with Italy’s advanced AI services. We bring their use cases, data and expertise to the teams that can put them to work.")}
      </>
    ),
  },
  {
    logo: '/assets/progetti/anitec-assinform.png',
    logoStyle: { maxHeight: '70%' },
    alt: 'Anitec-Assinform',
    link: 'https://www.anitec-assinform.it/',
    description: (
      <>
        {copy("Il Campania DIH è socio di Anitec-Assinform, la principale associazione di categoria in Italia per le imprese dell'Information and Communication Technology (ICT), aderente a Confindustria.", "Campania DIH is a member of Anitec-Assinform, Italy’s leading trade association for information and communication technology (ICT) companies and a member of Confindustria.")}
      </>
    ),
  },
]

const COLLABORATIONS: CollaborationItem[] = [
  {
    logo: '/assets/progetti/federico-ii.svg',
    logoStyle: { maxHeight: '70%' },
    alt: copy('Università degli Studi di Napoli Federico II', 'University of Naples Federico II'),
    description: (
      <>
        {copy("Il Campania DIH ha curato il \"Laboratorio di valutazione della maturità digitale e tecnologie abilitanti per l'industria 4.0 - Gli strumenti per la trasformazione digitale\", organizzato nell'ambito del corso universitario \"Statistical modelling for business. Transizione digitale e PMI: strategie e strumenti\" del Dipartimento di Economia, Management, Istituzioni.", "Campania DIH ran a workshop on assessing digital maturity and Industry 4.0 enabling technologies, covering the tools for digital transformation. It formed part of the university course “Statistical modelling for business. Digital transition and SMEs: strategies and tools” in the Department of Economics, Management and Institutions.")}
      </>
    ),
  },
  {
    logo: '/assets/progetti/parthenope-full.png',
    alt: copy('Università degli Studi di Napoli "Parthenope"', "University of Naples Parthenope"),
    description: (
      <>
        {copy("Il Campania DIH è partner tecnico del Contamination Lab UniParthenope (CLab), il percorso di tirocinio extracurricolare dell'Università degli Studi di Napoli \"Parthenope\" promosso dal Dipartimento di Studi Economici e Giuridici per formare gli studenti alla cultura d'impresa e all'imprenditorialità.", "Campania DIH is a technical partner of the UniParthenope Contamination Lab (CLab), an extracurricular internship programme run by the University of Naples Parthenope’s Department of Economic and Legal Studies to help students develop business and entrepreneurial skills.")}
      </>
    ),
  },
  {
    logo: '/assets/progetti/odcec-napoli.png',
    alt: copy('Ordine dei Dottori Commercialisti e degli Esperti Contabili di Napoli', 'Naples Order of Chartered Accountants'),
    description: (
      <>
        {copy("Il Campania DIH e l'Ordine dei Dottori Commercialisti e degli Esperti Contabili (ODCEC) di Napoli hanno sottoscritto un protocollo per lavorare sui temi della trasformazione digitale e della riduzione del digital divide imprenditoriale.", "Campania DIH and the Naples Order of Chartered Accountants (ODCEC) have signed an agreement to work together on digital transformation and on closing the digital divide among businesses.")}
      </>
    ),
  },
]

function CollaborationSection({
  title,
  items,
  className,
}: {
  title: string
  items: CollaborationItem[]
  className: string
}) {
  return (
    <div className={`${className} reveal-element`}>
      <h2 className="text-2xl md:text-[30px] font-light text-brand-navy mb-6 tracking-tight">
        {title}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {items.map((item) => {
          const Wrapper: 'a' | 'div' = item.link ? 'a' : 'div'
          return (
            <Wrapper
              key={item.alt ?? item.title}
              {...(item.link
                ? { href: item.link, target: '_blank', rel: 'noopener noreferrer' }
                : {})}
              style={{ backgroundColor: 'rgba(227, 234, 236, 0.95)' }}
              className="flex flex-col items-center gap-3 rounded-[20px] p-6 shadow-neumorphic no-underline text-center transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center justify-center h-20 w-full">
                {item.logo ? (
                  <img
                    src={item.logo}
                    alt={item.alt}
                    style={item.logoStyle}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-3xl font-bold text-brand-navy tracking-tight">
                    {item.title}
                  </span>
                )}
              </div>
              <p className="text-sm leading-snug text-brand-dark-navy/80 font-normal">
                {item.description}
              </p>
            </Wrapper>
          )
        })}
      </div>
    </div>
  )
}

export function ProjectsPage() {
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

    return () => {
      observer.disconnect()
    }
  }, [])

  return (
    <>
      <Navbar />

      <main
        className="flex-grow pt-44 sm:pt-52 relative bg-cover bg-top bg-no-repeat bg-brand-surface"
        style={{ backgroundImage: "url('/assets/sfondo.svg')" }}
      >
        <div className="absolute inset-0 bg-white/20 pointer-events-none" />

        <div className="container-page relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-10 lg:gap-16 mb-20 sm:mb-28 items-start reveal-element">
            <h1 className="text-[36px] lg:text-[52px] font-light text-brand-navy leading-[1.2] tracking-tight">
              {copy("I progetti del", "Projects by")}
              <br />
              Campania DIH
            </h1>
            <p className="text-base lg:text-xl text-brand-dark-navy/80 leading-relaxed font-normal">
              {copy("Il Campania DIH nell'ultimo triennio ha operato come snodo tra politiche europee e nazionali e bisogni concreti di imprese e PA, coordinando e integrando programmi UE e PNRR in servizi operativi, misurabili e replicabili a supporto della trasformazione digitale.", "Over the past three years, Campania DIH has connected European and national policies with the needs of businesses and public bodies. We coordinate EU and Italian recovery-plan programmes to deliver measurable digital transformation services that can be replicated elsewhere.")}
            </p>
          </div>

          <div className="flex flex-col gap-8 mb-24">
            {MAIN_PROJECTS.map((project, index) => (
              <a
                key={project.alt}
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: 'rgba(227, 234, 236, 0.95)' }}
                className={`relative z-10 rounded-[20px] p-9 shadow-neumorphic grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-8 sm:gap-20 items-center no-underline transition-all duration-300 hover:-translate-y-1 reveal-element ${
                  index === 0 ? '' : `reveal-delay-${Math.min(index, 7) * 100}`
                }`}
              >
                <div className="flex items-center justify-center h-24 sm:h-28">
                  <img
                    src={project.logo}
                    alt={project.alt}
                    style={project.logoStyle}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <p className="text-sm sm:text-base text-brand-dark-navy/85 leading-relaxed font-normal">
                  {project.description}
                </p>
              </a>
            ))}
          </div>

          <CollaborationSection
            title={copy("Partnership", "Partnerships")}
            items={PARTNERSHIPS}
            className="mb-16 lg:mb-20"
          />
          <CollaborationSection
            title={copy("Collaborazioni", "Collaborations")}
            items={COLLABORATIONS}
            className="mb-20 lg:mb-28"
          />
        </div>

        <ContactPrefooter />
      </main>

      <Footer />
    </>
  )
}
