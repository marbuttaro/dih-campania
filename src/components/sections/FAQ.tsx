import { copy } from '../../i18n/copy'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

const FAQ_ITEMS = [
  {
    question: copy('Che cos\'è il Campania DIH?', "What is Campania DIH?"),
    answer:
      copy('Il Campania Digital Innovation Hub è il punto di riferimento regionale per accompagnare imprese e Pubblica Amministrazione nei percorsi di trasformazione digitale e sostenibile. Fa parte della rete nazionale dei Digital Innovation Hub di Confindustria e mette in relazione imprese, competenze, tecnologie, università, centri di ricerca, startup e istituzioni.', "Campania Digital Innovation Hub helps businesses and public bodies in Campania navigate digital transformation and sustainability. We are part of Confindustria’s national Digital Innovation Hub network and connect businesses with technology, expertise, universities, research centres, start-ups and institutions."),
  },
  {
    question: copy('A chi si rivolgono i servizi del Campania DIH?', "Who can use Campania DIH’s services?"),
    answer:
      copy('I servizi del Campania DIH sono rivolti principalmente alle imprese, con particolare attenzione alle PMI, e alla Pubblica Amministrazione. Il supporto può riguardare diversi livelli del percorso di innovazione: dalla comprensione dei fabbisogni e della maturità digitale fino alla sperimentazione di tecnologie, alla formazione e alla definizione di percorsi di trasformazione.', "Our services are designed for businesses, especially SMEs, and for public bodies. We help at each stage, from identifying needs and assessing digital maturity to testing technologies, training teams and planning the next steps."),
  },
  {
    question: copy('Come può aiutare il Campania DIH la mia impresa?', "How can Campania DIH help my business?"),
    answer:
      copy('Il Campania DIH parte dalle esigenze dell\'impresa e la accompagna nell\'individuazione delle soluzioni più adatte. Attraverso assessment, consulenza, formazione, sperimentazione e attività di networking, aiuta a orientare le scelte tecnologiche, sviluppare nuove competenze e costruire collaborazioni e progetti di innovazione.', "We start with the needs of your business. Through assessments, advice, training, experimentation and networking, we help you choose technologies, build skills and find partners for innovation projects."),
  },
  {
    question: copy('Devo avere già un progetto di innovazione per rivolgermi al Campania DIH?', "Do I need an innovation project before contacting Campania DIH?"),
    answer:
      copy('No. Il percorso può partire anche da un\'esigenza, una criticità o un\'opportunità che l\'impresa vuole approfondire. Il Campania DIH aiuta a inquadrare il fabbisogno, individuare le possibili soluzioni e orientare l\'impresa verso competenze, tecnologie e opportunità coerenti. Questo approccio riprende la funzione originaria del DIH di colmare il divario tra bisogni di innovazione e soluzioni disponibili.', "No. You can start with a problem you want to solve, a need or an opportunity you want to explore. We help you clarify the challenge, identify possible solutions and find the expertise, technology and opportunities that fit."),
  },
  {
    question: copy('Il Campania DIH offre solo servizi legati alla tecnologia?', "Does Campania DIH only offer technology services?"),
    answer:
      copy('No. La trasformazione digitale coinvolge tecnologie, persone, competenze e organizzazione. Per questo il Campania DIH affianca ai servizi tecnologici attività di formazione, orientamento, ricerca, networking e sviluppo di progetti, mettendo in relazione imprese e soggetti dell\'ecosistema dell\'innovazione.', "No. Digital transformation involves people, skills and organisational change as well as technology. Our services include training, guidance, research, networking and project development, connecting businesses with partners across the innovation community."),
  },
]

export function FAQ() {
  return (
    <section id="faq" data-no-glow className="py-20 lg:py-28">
      <div className="container-page">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-24 items-start">
          <div className="flex-1 lg:sticky lg:top-36">
            {/* Eccezione voluta alla scala: titolo e sottotitolo FAQ restano più grandi */}
            <h2 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-light text-brand-navy mb-1.5 leading-none">
              {copy("Hai domande?", "Have questions?")}
            </h2>
            <p className="text-xl sm:text-2xl lg:text-[1.8rem] text-brand-dark-navy font-light">
              {copy("Noi abbiamo le risposte.", "Find answers here.")}
            </p>
          </div>

          <div className="flex-[1.5] w-full">
            <Accordion type="single" collapsible>
              {FAQ_ITEMS.map((item, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger>
                    <span className="text-base lg:text-lg text-brand-navy font-normal">
                      {item.question}
                    </span>
                    <span className="ml-auto flex size-10 sm:size-[50px] items-center justify-center rounded-full bg-white shadow-[0_4px_15px_rgba(0,25,51,0.08)] shrink-0 transition-transform">
                      <img
                        src="/assets/icon_plus.svg"
                        alt=""
                        aria-hidden
                        className="plus size-7"
                      />
                      <img
                        src="/assets/icon_minus.svg"
                        alt=""
                        aria-hidden
                        className="minus size-7"
                      />
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
              <div className="border-t border-brand-navy/20" />
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  )
}
