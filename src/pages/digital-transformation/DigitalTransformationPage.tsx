import { copy } from '../../i18n/copy'
import { useContactRequest } from '@/lib/useContactRequest'
import { useState, useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'

export function DigitalTransformationPage() {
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
                {copy("Accompagnare la", "Supporting")}<br />
                {copy("trasformazione digitale", "digital transformation")}<br />
                {copy("delle imprese campane", "for businesses in Campania")}
              </h1>
              <p className="text-sm sm:text-base text-brand-dark-navy/85 font-normal leading-relaxed mb-10 max-w-[540px]">
                {copy("Campania DIH supporta le imprese nella loro evoluzione digitale e sostenibile attraverso interventi concreti che partono dalla valutazione dei digital needs aziendali sulla base dei quali costruire una roadmap di implementazione.", "We help businesses in Campania plan digital and sustainable development. We start by assessing your digital needs, then draw up a roadmap for implementation.")}
              </p>

              {/* Clean White Metric Card matching mockup */}
              <div className="inline-flex items-center gap-6 shadow-box py-4 px-7">
                <span className="text-5xl sm:text-[54px] font-semibold text-brand-light-blue leading-none tracking-tight">
                  +230
                </span>
                <span className="text-sm sm:text-base font-semibold text-brand-dark-navy leading-snug">
                  {copy("Servizi Erogati", "Services delivered")}<br />
                  {copy("dal 2018", "since 2018")}
                </span>
              </div>
            </div>

            {/* Right Column: Hero Graphic/Image with vertical aspect ratio */}
            <div className="flex-1 w-full flex justify-center lg:justify-end reveal-element reveal-delay-200">
              <div className="relative rounded-[20px] overflow-hidden shadow-box max-w-[420px] w-full aspect-[4/5] bg-brand-dark-navy/10" style={{ padding: 0 }}>
                <img
                  src="/assets/immagine.png"
                  alt={copy("Trasformazione Digitale", "Digital transformation")}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  className="block"
                />
              </div>
            </div>
          </div>

          {/* 2. Horizontal Assessment Detail Bar (Solid White Premium Card with shadow-box) */}
          <div className="shadow-box mb-12 flex flex-col md:flex-row gap-6 md:gap-12 items-start md:items-center reveal-element">
            <div className="md:basis-[38%] shrink-0">
              <h2 className="text-3xl md:text-[42px] font-medium text-brand-navy leading-[1.15] mb-3 tracking-tight">
                First Digital<br /> Assessment
              </h2>
              <p className="text-lg md:text-[22px] font-light text-brand-navy leading-tight">
                {copy("Misurare la maturità digitale per guidare la trasformazione", "Measure digital maturity to guide transformation")}
              </p>
            </div>
            <div className="md:basis-[62%]">
              <p className="text-sm sm:text-base text-brand-dark-navy/80 leading-relaxed font-normal">
                {copy("Il Campania DIH accompagna le imprese nella trasformazione digitale attraverso un assessment strutturato che analizza processi, tecnologie, competenze e organizzazione. Dalla diagnosi dei digital needs alla definizione di una roadmap personalizzata, per innovare in modo consapevole e sostenibile.", "Our structured assessment looks at processes, technologies, skills and organisation. We identify digital needs and develop a tailored roadmap so you can plan innovation with confidence and sustainability in mind.")}
              </p>
            </div>
          </div>

          {/* 3. Three-Column Cards Grid (using shadow-box) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            
            {/* Card 1: Perché partire dall'assessment */}
            <div className="h-full shadow-box flex flex-col items-start text-left transition-all duration-300 hover:-translate-y-1 reveal-element reveal-delay-100">
              <div className="size-14 rounded-[14px] bg-brand-dark-navy flex items-center justify-center mb-6 shadow-[0_6px_15px_rgba(0,25,51,0.12)] overflow-hidden">
                <img src="/assets/contesto.svg" alt={copy("Perché partire dall'assessment", "Why start with an assessment?")} style={{ width: '100%', height: '100%', objectFit: 'cover' }} className="block" />
              </div>
              <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-4 tracking-tight leading-tight">
                {copy("Perché partire", "Why start with")}<br />{copy("dall'assessment", "an assessment?")}</h3>
              <p className="text-sm text-brand-dark-navy/80 leading-relaxed font-normal">
                {copy("La trasformazione digitale richiede prima di tutto una conoscenza chiara del punto di partenza. Il First Digital Assessment misura il livello di maturità digitale dell'impresa, evidenzia punti di forza e criticità e individua i principali gap tecnologici, organizzativi e di competenze.", "Understanding your starting point is essential. The First Digital Assessment measures digital maturity, identifies strengths and weaknesses, and highlights gaps in technology, organisation and skills.")}
              </p>
            </div>

            {/* Card 2: Come si sviluppa l'analisi */}
            <div className="h-full shadow-box flex flex-col items-start text-left transition-all duration-300 hover:-translate-y-1 reveal-element reveal-delay-200">
              <div className="size-14 rounded-[14px] bg-brand-dark-navy flex items-center justify-center mb-6 shadow-[0_6px_15px_rgba(0,25,51,0.12)] overflow-hidden">
                <img src="/assets/analisi.svg" alt={copy("Come si sviluppa l'analisi", "How the analysis works")} style={{ width: '100%', height: '100%', objectFit: 'cover' }} className="block" />
              </div>
              <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-4 tracking-tight leading-tight">
                {copy("Come si sviluppa", "How the analysis")}<br />{copy("l'analisi", "works")}</h3>
              <p className="text-sm text-brand-dark-navy/80 leading-relaxed font-normal">
                {copy("L'assessment combina interviste strutturate e analisi dei principali processi aziendali: produzione, logistica, marketing, amministrazione, risorse umane e sostenibilità. La valutazione considera tecnologie, organizzazione e competenze per restituire una lettura integrata della capacità dell'impresa di affrontare la transizione digitale.", "The assessment combines structured interviews with a review of key business processes, from production and logistics to marketing, administration, human resources and sustainability. We consider technology, organisation and skills together to assess how prepared your business is for digital change.")}
              </p>
            </div>

            {/* Card 3: Dalla diagnosi alla roadmap */}
            <div className="h-full shadow-box flex flex-col items-start text-left transition-all duration-300 hover:-translate-y-1 reveal-element reveal-delay-300">
              <div className="size-14 rounded-[14px] bg-brand-dark-navy flex items-center justify-center mb-6 shadow-[0_6px_15px_rgba(0,25,51,0.12)] overflow-hidden">
                <img src="/assets/metodo.svg" alt={copy("Dalla diagnosi alla roadmap", "From diagnosis to a roadmap")} style={{ width: '100%', height: '100%', objectFit: 'cover' }} className="block" />
              </div>
              <h3 className="text-2xl md:text-[30px] font-medium text-brand-navy mb-4 tracking-tight leading-tight">
                {copy("Dalla diagnosi", "From diagnosis")}<br />{copy("alla roadmap", "to a roadmap")}</h3>
              <p className="text-sm text-brand-dark-navy/80 leading-relaxed font-normal">
                {copy("Il percorso si conclude con un report personalizzato che individua priorità e opportunità di intervento e definisce una roadmap di innovazione. L'obiettivo è orientare gli investimenti verso soluzioni realmente coerenti con le esigenze dell'impresa, migliorando efficienza, competitività e sostenibilità.", "You receive a report that identifies priorities and opportunities and sets out an innovation roadmap. It helps you direct investment where it can improve efficiency, competitiveness and sustainability.")}
              </p>
            </div>
          </div>

          {/* 4. Bottom Context Quote */}
          <div className="max-w-[920px] mx-auto text-center mb-24 px-4 reveal-element">
            <p className="text-sm sm:text-base text-brand-dark-navy/90 leading-relaxed font-normal">
              {copy("In un territorio dove l'innovazione si intreccia con il patrimonio produttivo locale, il First Digital Assessment rappresenta quindi uno strumento di crescita e consapevolezza: un punto di partenza per accompagnare le imprese campane verso un futuro più connesso, sostenibile e intelligente.", "Campania’s innovative industries build on a rich manufacturing heritage. The First Digital Assessment helps businesses understand where they stand and plan for a more connected, sustainable and technology-driven future.")}
            </p>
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
                  {copy("Richiedi il tuo assessment", "Request your assessment")}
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
                  <p className="text-brand-light-blue/80">{copy("Grazie, ti contatteremo il prima possibile per fissare l'assessment.", "Thank you, we'll contact you as soon as possible to fix the setup.")}</p>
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
