import { copy } from '../../i18n/copy'
import { useContactRequest } from '@/lib/useContactRequest'
import { useState, useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'

export function IntelligenzaArtificialePage() {
  const [formData, setFormData] = useState({
    lastName: '',
    firstName: '',
    email: '',
    phone: '',
    message: '',
  })

  const { send, sending, error } = useContactRequest('servizio')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.15,
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          obs.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll('.reveal-element');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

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

  return (
    <>
      <Navbar />

      {/* Main Page Content */}
      <main
        className="flex-grow pt-36 relative bg-cover bg-top bg-no-repeat bg-brand-surface"
        style={{
          backgroundImage: "url('/assets/sfondo.svg')",
        }}
      >
        {/* Soft atmospheric overlay */}
        <div className="absolute inset-0 bg-white/15 pointer-events-none" />

        <div className="container-page relative z-10">
          <a
            href="/servizi#servizi"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy/70 hover:text-brand-navy transition-colors mb-6 reveal-element no-underline"
          >
            <ArrowLeft className="size-4" />
            {copy("Torna ai servizi", "Back to services")}
          </a>

          {/* 1. Hero Section Content: Two Columns */}
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-center mb-24">
            {/* Left Column: Text & Metrics */}
            <div className="flex-[1.1] text-left reveal-element">
              <h1 className="text-[36px] lg:text-[52px] font-light text-brand-dark-navy leading-[1.2] mb-6 tracking-tight">
                {copy("Dalla data readiness", "From data readiness")}<br />
                {copy("ai casi d'uso: sperimentare", "to use cases: explore")}<br />
                {copy("l'IA prima di investire", "AI before you invest")}
              </h1>
              <p className="text-sm sm:text-base text-brand-dark-navy/85 font-normal leading-relaxed mb-10 max-w-[540px]">
                {copy("Il Campania DIH accompagna le imprese nell'adozione dell'Intelligenza Artificiale attraverso strumenti di data readiness, formazione e consulenza. L'obiettivo è individuare applicazioni ad alto valore e sperimentare soluzioni di IA in modo sicuro, responsabile e orientato al business.", "The Campania DIH accompanies enterprises in the adoption of Artificial Intelligence through data readiness, training and consultancy tools.The goal is to identify high-value applications and experience IA solutions safely, responsible and business oriented.")}
              </p>

              {/* Clean White Announcement Card matching mockup */}
              <div className="inline-flex items-center gap-4 shadow-box py-4 px-7">
                <span className="shrink-0 inline-flex items-center justify-center rounded-full bg-brand-light-blue/15 text-brand-light-blue text-xs font-semibold uppercase tracking-wide px-3 py-1.5">
                  {copy("Novità", "New")}
                </span>
                <span className="text-sm sm:text-base font-semibold text-brand-dark-navy leading-snug">
                  {copy("Nuovo tool presto disponibile", "A new tool is coming soon")}<br />
                  {copy("per la data readiness", "for data readiness")}
                </span>
              </div>
            </div>

            {/* Right Column: Hero Graphic/Image with vertical aspect ratio */}
            <div className="flex-1 w-full flex justify-center lg:justify-end reveal-element reveal-delay-200">
              <div className="relative rounded-[20px] overflow-hidden shadow-box max-w-[420px] w-full aspect-[4/5] bg-brand-dark-navy/10" style={{ padding: 0 }}>
                <img
                  src="/assets/slider_servizi_3.png"
                  alt={copy("Intelligenza Artificiale", "Artificial intelligence")}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  className="block"
                />
              </div>
            </div>
          </div>

          {/* 2. Three-Column Cards Grid (using shadow-box) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">

            {/* Card 1: Preparare i dati */}
            <div className="h-full shadow-box flex flex-col items-start text-left transition-all duration-300 hover:-translate-y-1 reveal-element reveal-delay-100">
              <div className="size-14 rounded-[14px] bg-brand-dark-navy flex items-center justify-center mb-6 shadow-[0_6px_15px_rgba(0,25,51,0.12)] overflow-hidden">
                <img src="/assets/analisi.svg" alt={copy("Preparare i dati", "Preparing your data")} style={{ width: '100%', height: '100%', objectFit: 'cover' }} className="block" />
              </div>
              <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-4 tracking-tight leading-tight">
                {copy("Preparare", "Preparing")}<br />{copy("i dati", "your data")}</h3>
              <p className="text-sm text-brand-dark-navy/80 leading-relaxed font-normal">
                {copy("L'adozione dell'IA parte dalla disponibilità di dati affidabili, accessibili e utilizzabili. Il nuovo tool per la data readiness aiuta l'impresa a comprendere quanto la propria organizzazione sia pronta a valorizzare i dati e a individuare eventuali criticità su qualità, gestione e infrastrutture.", "The adoption of AI starts from the availability of reliable, accessible and usable data.The new tool for the data readiness helps the company understand how its organization is ready to value data and identify any critical issues on quality, management and infrastructure.")}
              </p>
            </div>

            {/* Card 2: Dall'idea al caso d'uso */}
            <div className="h-full shadow-box flex flex-col items-start text-left transition-all duration-300 hover:-translate-y-1 reveal-element reveal-delay-200">
              <div className="size-14 rounded-[14px] bg-brand-dark-navy flex items-center justify-center mb-6 shadow-[0_6px_15px_rgba(0,25,51,0.12)] overflow-hidden">
                <img src="/assets/idea.svg" alt={copy("Dall'idea al caso d'uso", "From idea to use case")} style={{ width: '100%', height: '100%', objectFit: 'cover' }} className="block" />
              </div>
              <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-4 tracking-tight leading-tight">
                {copy("Dall'idea", "From idea")}<br />{copy("al caso d'uso", "to use case")}</h3>
              <p className="text-sm text-brand-dark-navy/80 leading-relaxed font-normal text-pretty">
                {copy("L'IA diventa realmente utile quando risponde a esigenze concrete dell'impresa. Il Campania DIH supporta l'individuazione dei casi d'uso a maggiore valore, dall'analisi dei dati all'automazione intelligente, dall'IA generativa ai sistemi di supporto alle decisioni, anche attraverso percorsi di formazione e accompagnamento.", "The Campania DIH supports the identification of cases of use with greater value, from data analysis to intelligent automation, from generating AI to decision support systems, also through training and accompaniment paths.")}
              </p>
            </div>

            {/* Card 3: Testare prima di investire */}
            <div className="h-full shadow-box flex flex-col items-start text-left transition-all duration-300 hover:-translate-y-1 reveal-element reveal-delay-300">
              <div className="size-14 rounded-[14px] bg-brand-dark-navy flex items-center justify-center mb-6 shadow-[0_6px_15px_rgba(0,25,51,0.12)] overflow-hidden">
                <img src="/assets/test.svg" alt={copy("Testare prima di investire", "Test before you invest")} style={{ width: '100%', height: '100%', objectFit: 'cover' }} className="block" />
              </div>
              <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-4 tracking-tight leading-tight">
                {copy("Testare prima", "Test before")}<br />{copy("di investire", "you invest")}</h3>
              <p className="text-sm text-brand-dark-navy/80 leading-relaxed font-normal">
                {copy("Attraverso l'approccio Test Before Invest, le imprese possono sperimentare tecnologie e soluzioni prima di affrontare investimenti più strutturati. Progetti pilota e collaborazioni con imprese, utilities, enti pubblici e centri di ricerca permettono di verificarne applicabilità, benefici e sostenibilità.", "Through the Test Before Invest approach, companies can experiment with technologies and solutions before facing more structured investments. Pilot projects and collaborations with businesses, utilities, public bodies and research centers enable them to verify their applicability, benefits and sustainability.")}
              </p>
            </div>
          </div>

        </div> {/* Chiude container-page */}

        {/* 5. Custom Assessment Form Section (Full Width Background) */}
        <div id="contatti" className="w-full relative sm:bg-[url('/assets/sfondo_form.png')] sm:bg-cover sm:bg-center mt-20 lg:mt-28 pt-20 pb-0 sm:pb-20 reveal-element scroll-mt-28">
          <div className="container-page relative z-10">
            <div className="-mx-8 sm:mx-auto sm:max-w-[920px] rounded-none sm:rounded-[20px] p-8 sm:p-12 text-white shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative overflow-hidden backdrop-blur-[3px] glass-stroke-container bg-[url('/assets/sfondo_contatti_mobile.png')] bg-cover bg-center sm:bg-none">
              
              {/* Ambient inner glow */}
              <div className="absolute -top-40 -right-40 size-80 bg-brand-light-blue/10 rounded-full blur-[80px] pointer-events-none" />

              <div className="relative z-10 text-center mb-8">
                <h2 className="text-[34px] leading-[1.1] sm:leading-normal font-light mb-2 text-white tracking-tight">
                  {copy("Richiedi maggiori informazioni", "Request more information")}
                </h2>
                <p className="text-sm sm:text-base text-brand-light-blue/80 font-normal">
                  {copy("Compila il form e prenota il tuo appuntamento", "Fill in the form to book an appointment")}
                </p>
              </div>

              {submitted ? (
                <div className="text-center py-12 flex flex-col items-center justify-center">
                  <div className="size-16 rounded-full bg-brand-light-blue/20 flex items-center justify-center mb-4 border border-brand-light-blue/40">
                    <svg className="size-8 text-brand-light-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-semibold mb-2">{copy("Richiesta Inviata!", "Request sent!")}</h3>
                  <p className="text-brand-light-blue/80">{copy("Grazie, ti contatteremo il prima possibile per maggiori informazioni.", "Thank you. We’ll be in touch as soon as possible with more information.")}</p>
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
                      {copy("Invia Richiesta", "Send request")}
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
