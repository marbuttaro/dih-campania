import { copy } from '../../i18n/copy'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

export function About() {
  const ref = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, (value) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      return 0
    }
    return 100 - value * 200
  })

  return (
    <section
      id="chisiamo"
      ref={ref}
      className="py-20 lg:py-24"
    >
      <div className="container-page">
        <div className="flex flex-col lg:flex-row gap-10 mb-20 lg:mb-28 items-start">
          <motion.div className="flex-1" style={{ y }}>
            <h2 className="text-[34px] lg:text-[44px] font-light text-brand-navy leading-[1.1] tracking-[-1px]">
              {copy("Un facilitatore tra il", "Connecting")}
              <br className="hidden sm:block" />
              {' '}{copy("mondo produttivo", "businesses")}<br className="hidden sm:block" />
              {' '}{copy("e le istituzioni", "and institutions")}</h2>
          </motion.div>
          <div className="flex-1 lg:pt-2.5">
            <p className="text-base lg:text-xl leading-snug text-brand-navy">
              <span className="text-brand-light-blue font-semibold">
                {copy("Il Campania Digital Hub", "Campania Digital Hub")}
              </span>{' '}
              {copy("agisce come facilitatore tra il mondo produttivo, la ricerca, le startup e le istituzioni, offrendo strumenti, competenze e connessioni per aiutare le imprese a crescere nell'era digitale.", "brings together businesses, researchers, start-ups and institutions. We offer the tools, expertise and connections that businesses need to grow in the digital age.")}
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-center lg:items-stretch">
          <div className="basis-full lg:basis-[40%] flex flex-col justify-center shadow-box">
            <h3 className="text-[28px] lg:text-[30px] text-brand-dark-navy mb-6 font-semibold leading-tight">
              {copy("Cosa può fare Campania DIH per le imprese?", "How can Campania DIH help businesses?")}
            </h3>
            <p className="text-base lg:text-xl text-brand-dark-navy/70 leading-snug font-light">
              {copy("Il Campania DIH supporta le aziende in", "Campania DIH supports businesses at")}{' '}
              <strong className="text-brand-dark-navy font-semibold">
                {copy("tutte le fasi del percorso di trasformazione digitale", "every stage of their digital transformation")}
              </strong>
              {copy(": dall'analisi dello stato di partenza alla realizzazione di progetti concreti, fino all'accesso a incentivi e opportunità di finanziamento.", ", from assessing their starting point and delivering projects to securing incentives and funding.")}
            </p>
          </div>
          <div className="basis-full lg:basis-[60%] h-[400px] rounded-[20px] overflow-hidden shadow-[0_15px_40px_rgba(0,25,51,0.1)] flex">
            <img
              src="/assets/foto_1.png"
              alt="Digital hub working"
              className="w-full h-full object-cover block"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
