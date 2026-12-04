import { copy } from '../../i18n/copy'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

export function Grants() {
  const ref = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  // Movimento ridotto: con il titolo a 34 px su telefono un'escursione maggiore lo sovrapponeva al testo
  const y = useTransform(scrollYProgress, [0, 1], [20, -20])

  return (
    <section
      id="bandi"
      ref={ref}
      className="relative bg-cover bg-center overflow-hidden min-h-[400px] flex items-center py-16 lg:py-20"
      style={{ backgroundImage: "url('/assets/sfondo_bandi.png')" }}
    >
      <div className="container-page w-full">
        <div className="bg-white/[0.05] backdrop-blur-2xl border border-white/10 rounded-[20px] p-8 sm:p-12 lg:px-16 lg:py-10 max-w-[900px] text-white shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
          <motion.h2
            className="text-[34px] lg:text-[44px] font-light leading-tight mb-6 text-white"
            style={{ y }}
          >
            {copy("Trasforma la tua impresa", "Transform your business")}
            <br />
            {copy("con i bandi attivi", "with open funding calls")}
          </motion.h2>
          <p className="text-base lg:text-xl leading-snug text-brand-light-blue mb-7 max-w-[600px]">
            {copy("Ti aiutiamo a orientarti tra i bandi attivi e a cogliere le migliori opportunità", "We help you navigate open funding calls and find the opportunities that suit your business.")}
          </p>
          <a
            href="/bandi"
            className="inline-block px-8 py-3.5 rounded-[12px] text-base bg-white/[0.09] border border-white/40 backdrop-blur-md text-white font-semibold shadow-[0_4px_4px_rgba(0,0,0,0.25)] transition-all duration-300 hover:bg-white/20 hover:-translate-y-0.5"
          >
            {copy("Scopri le opportunità", "Explore funding opportunities")}
          </a>
        </div>
      </div>
    </section>
  )
}
