import { copy } from '../../i18n/copy'
import { useContactRequest } from '@/lib/useContactRequest'
import { useState, useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'

export function CybersecurityPage() {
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
                {copy("Rafforzare la sicurezza", "Strengthen your")}<br />
                {copy("digitale e la resilienza", "digital security")}<br />
                {copy("dell'impresa", "and business resilience")}
              </h1>
              <p className="text-sm sm:text-base text-brand-dark-navy/85 font-normal leading-relaxed mb-10 max-w-[540px]">
                {copy("Il Campania DIH supporta le imprese nel rafforzamento della sicurezza informatica attraverso Cyber Assessment, formazione e orientamento alla compliance. Un percorso per prevenire le minacce, proteggere dati e sistemi e affrontare con maggiore consapevolezza i rischi della trasformazione digitale.", "Campania DIH helps businesses improve cybersecurity through assessments, training and compliance guidance. We help you prevent threats, protect data and systems and understand the risks that come with digital transformation.")}
              </p>

              {/* Clean White Metric Card matching mockup */}
              <div className="inline-flex items-center gap-6 shadow-box py-4 px-7">
                <span className="text-5xl sm:text-[54px] font-semibold text-brand-light-blue leading-none tracking-tight">
                  60+
                </span>
                <span className="text-sm sm:text-base font-semibold text-brand-dark-navy leading-snug">
                  {copy("Servizi Erogati", "Services delivered")}<br />
                  {copy("dal 2024", "since 2024")}
                </span>
              </div>
            </div>

            {/* Right Column: Hero Graphic/Image with vertical aspect ratio */}
            <div className="flex-1 w-full flex justify-center lg:justify-end reveal-element reveal-delay-200">
              <div className="relative rounded-[20px] overflow-hidden shadow-box max-w-[420px] w-full aspect-[4/5] bg-brand-dark-navy/10" style={{ padding: 0 }}>
                <img
                  src="/assets/slider_servizi_2.png"
                  alt={copy("Cybersicurezza", "Cybersecurity")}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  className="block"
                />
              </div>
            </div>
          </div>

          {/* 2. Three-Column Cards Grid (using shadow-box) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">

            {/* Card 1: Conoscere i rischi */}
            <div className="h-full shadow-box flex flex-col items-start text-left transition-all duration-300 hover:-translate-y-1 reveal-element reveal-delay-100">
              <div className="size-14 rounded-[14px] bg-brand-dark-navy flex items-center justify-center mb-6 shadow-[0_6px_15px_rgba(0,25,51,0.12)] overflow-hidden">
                <img src="/assets/rischi.svg" alt={copy("Conoscere i rischi", "Understanding the risks")} style={{ width: '100%', height: '100%', objectFit: 'cover' }} className="block" />
              </div>
              <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-4 tracking-tight leading-tight">
                {copy("Conoscere", "Understanding")}<br />{copy("i rischi", "the risks")}</h3>
              <p className="text-sm text-brand-dark-navy/80 leading-relaxed font-normal">
                {copy("Cyber attacchi, furti di dati e interruzioni operative possono compromettere continuità e reputazione aziendale. Il Cyber Assessment aiuta l'impresa a riconoscere vulnerabilità e criticità legate a sistemi, processi e organizzazione, individuando le aree che richiedono maggiore attenzione.", "Cyberattacks, data theft and outages can damage your business’s operations and reputation. A cyber assessment reviews your systems, processes and organisation to identify vulnerabilities and the areas that need attention.")}
              </p>
            </div>

            {/* Card 2: Sicurezza e compliance */}
            <div className="h-full shadow-box flex flex-col items-start text-left transition-all duration-300 hover:-translate-y-1 reveal-element reveal-delay-200">
              <div className="size-14 rounded-[14px] bg-brand-dark-navy flex items-center justify-center mb-6 shadow-[0_6px_15px_rgba(0,25,51,0.12)] overflow-hidden">
                <img src="/assets/sicurezza.svg" alt={copy("Sicurezza e compliance", "Security and compliance")} style={{ width: '100%', height: '100%', objectFit: 'cover' }} className="block" />
              </div>
              <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-4 tracking-tight leading-tight">
                {copy("Sicurezza", "Security")}<br />{copy("e compliance", "and compliance")}</h3>
              <p className="text-sm text-brand-dark-navy/80 leading-relaxed font-normal">
                {copy("La cybersecurity riguarda anche procedure, competenze e responsabilità interne. Il servizio accompagna le imprese nella comprensione degli adempimenti applicabili e delle principali normative europee, tra cui la Direttiva NIS2, favorendo l'adozione di policy e pratiche coerenti con i requisiti di sicurezza.", "Cybersecurity also depends on internal procedures, skills and responsibilities. We help businesses understand applicable requirements and European legislation, including the NIS2 Directive, and develop appropriate policies and practices.")}
              </p>
            </div>

            {/* Card 3: Dalla consapevolezza all'azione */}
            <div className="h-full shadow-box flex flex-col items-start text-left transition-all duration-300 hover:-translate-y-1 reveal-element reveal-delay-300">
              <div className="size-14 rounded-[14px] bg-brand-dark-navy flex items-center justify-center mb-6 shadow-[0_6px_15px_rgba(0,25,51,0.12)] overflow-hidden">
                <img src="/assets/azione.svg" alt={copy("Dalla consapevolezza all'azione", "From awareness to action")} style={{ width: '100%', height: '100%', objectFit: 'cover' }} className="block" />
              </div>
              <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-4 tracking-tight leading-tight">
                {copy("Dalla consapevolezza", "From awareness")}<br />{copy("all'azione", "to action")}</h3>
              <p className="text-sm text-brand-dark-navy/80 leading-relaxed font-normal">
                {copy("L'analisi produce indicazioni operative sulle priorità da affrontare per migliorare la protezione di reti, dati e infrastrutture. A queste attività si affiancano iniziative di formazione, workshop e sensibilizzazione, per diffondere una cultura della sicurezza capace di coinvolgere l'intera organizzazione.", "The assessment sets priorities for protecting networks, data and infrastructure. Training, workshops and awareness activities help staff across the organisation apply those priorities in practice.")}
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
                  {copy("Richiedi il tuo Cyber Assessment", "Request a cyber assessment")}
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
                  <p className="text-brand-light-blue/80">{copy("Grazie, ti contatteremo il prima possibile per fissare il tuo Cyber Assessment.", "Thank you, we will contact you as soon as possible to fix your Cyber Assessment.")}</p>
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
