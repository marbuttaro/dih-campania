import { copy } from '../../i18n/copy'
import { useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

const APPROACH_CARDS: { icon: string; title: string; body: ReactNode }[] = [
  {
    icon: '/assets/chi-siamo/approccio/competenze.svg',
    title: copy('Connettere competenze, tecnologie e opportunità', "Connecting expertise, technology and opportunities"),
    body: (
      <>
        {copy("Il Campania DIH mette in relazione ", "Campania DIH brings together ")}<strong>{copy("imprese, startup, fornitori tecnologici, università, centri di ricerca e istituzioni,", "businesses, start-ups, technology providers, universities, research centres and public institutions,")}</strong>{copy(" favorendo lo scambio di conoscenze e lo sviluppo di collaborazioni. La sua squadra integra competenze tecnologiche, umanistiche e manageriali per affrontare l’innovazione a 360 gradi.", " helping them share knowledge and develop partnerships. Our team brings together technical, humanities and management expertise to address innovation from several perspectives.")}</>
    ),
  },
  {
    icon: '/assets/chi-siamo/approccio/progetto.svg',
    title: copy('Dall’esigenza al progetto', "From a business need to a project"),
    body: (
      <>
        {copy("Attraverso un approccio data driven, il Campania DIH ", "Through a data-driven approach, Campania DIH ")}<strong>{copy("trasforma i bisogni delle imprese in opportunità", "turns business needs into opportunities")}</strong>{copy(" di innovazione, contribuendo alla definizione di proposte progettuali e facilitando l’accesso a partnership e collaborazioni a livello nazionale ed europeo.", " for innovation, helping shape project proposals and build partnerships in Italy and across Europe.")}</>
    ),
  },
  {
    icon: '/assets/chi-siamo/approccio/incontri.svg',
    title: copy('Incontri e trasferimento tecnologico', "Knowledge exchange and technology transfer"),
    body: (
      <>
        {copy("Workshop, eventi, attività di technology transfer e iniziative di networking favoriscono la circolazione delle competenze e il confronto tra soggetti diversi, creando ", "Workshops, events, technology transfer and networking bring people together to exchange experience and ideas, creating ")}<strong>{copy("occasioni di collaborazione e contribuendo ad accelerare la doppia transizione digitale e sostenibile.", "opportunities to collaborate and accelerate the digital and green transitions.")}</strong>
      </>
    ),
  },
  {
    icon: '/assets/chi-siamo/approccio/rete.svg',
    title: copy('Una rete che cresce', "A growing network"),
    body: (
      <>
        {copy("Con EDIH PRIDE, coordinato dal Campania DIH con Meditech, Cerict e ICAR-CNR, si consolida una ", "EDIH PRIDE, coordinated by Campania DIH with Meditech, Cerict and ICAR-CNR, strengthens a ")}<strong>{copy("rete di competenze industriali e scientifiche", "network of industrial and scientific expertise")}</strong>{copy(" che facilita l’accesso delle imprese a servizi avanzati, sperimentazione e opportunità di finanziamento.", " that gives businesses access to advanced services, experimentation and funding opportunities.")}</>
    ),
  },
]

// Cards snap to the scroller's left padding, which aligns them with the page container
const startOffset = (el: HTMLElement) => parseFloat(getComputedStyle(el).paddingLeft)

export function ApproachSlider() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const [activeIndex, setActiveIndex] = useState(0)

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    let closestIndex = 0
    let closestDist = Infinity
    cardRefs.current.forEach((card, i) => {
      if (!card) return
      const dist = Math.abs(card.offsetLeft - startOffset(el) - el.scrollLeft)
      if (dist < closestDist) {
        closestDist = dist
        closestIndex = i
      }
    })
    // The last cards can't reach the snap point, so treat the scroll end as the last card
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
    setActiveIndex(atEnd ? APPROACH_CARDS.length - 1 : closestIndex)
  }

  const goTo = (index: number) => {
    const el = scrollRef.current
    const card = cardRefs.current[index]
    if (!el || !card) return
    el.scrollTo({ left: card.offsetLeft - startOffset(el), behavior: 'smooth' })
  }

  return (
    <section className="relative z-10 w-full pt-16 lg:pt-28 mb-24 reveal-element">
      <div className="container-page">
        <div className="max-w-[1200px] mx-auto mb-12">
          <h2 className="text-[34px] lg:text-[44px] font-light text-brand-navy leading-[1.2]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {copy("Un approccio integrato", "An integrated approach")}<br />{copy("all’innovazione", "to innovation")}</h2>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="relative flex gap-6 lg:gap-8 overflow-x-auto snap-x snap-mandatory no-scrollbar pt-4 pb-16 px-8 sm:px-12 lg:px-[max(3.5rem,calc((100vw-1200px)/2+6rem))] scroll-px-8 sm:scroll-px-12 lg:scroll-px-[max(3.5rem,calc((100vw-1200px)/2+6rem))]"
      >
        {APPROACH_CARDS.map((card, index) => (
          <div
            key={card.title}
            ref={(el) => {
              cardRefs.current[index] = el
            }}
            className="snap-start shrink-0 w-[85%] sm:w-[550px] sm:h-[330px] rounded-[20px] bg-brand-ice shadow-neumorphic p-7 sm:px-9 sm:py-8"
          >
            <img src={card.icon} alt="" className="size-14 mb-4" />
            <h3 className="text-lg sm:text-[20px] font-semibold text-brand-navy leading-tight mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {card.title}
            </h3>
            <p className="text-[14px] font-light text-brand-dark-navy leading-[1.45] [&_strong]:font-medium" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {card.body}
            </p>
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-2 -mt-6">
        {APPROACH_CARDS.map((card, index) => (
          <button
            key={card.title}
            type="button"
            aria-label={copy(`Vai a ${card.title}`, `Go to ${card.title}`)}
            onClick={() => goTo(index)}
            className={cn(
              'h-2 rounded-full transition-all duration-300',
              index === activeIndex ? 'w-8 bg-brand-navy' : 'w-2 bg-brand-navy/25',
            )}
          />
        ))}
      </div>
    </section>
  )
}
