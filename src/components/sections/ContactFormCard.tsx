import { copy } from '../../i18n/copy'
import { useContactRequest } from '@/lib/useContactRequest'
import { useState, type FormEvent } from 'react'

export function ContactFormCard() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    message: '',
  })
  const { send, sending, error } = useContactRequest('contatto')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!await send(formData)) return
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setFormData({ firstName: '', lastName: '', email: '', phone: '', message: '' })
    }, 3000)
  }

  return (
    <div className="-mx-8 sm:mx-auto sm:max-w-[920px] rounded-none sm:rounded-[20px] p-8 sm:p-12 text-white shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative overflow-hidden backdrop-blur-[3px] glass-stroke-container bg-[url('/assets/sfondo_contatti_mobile.png')] bg-cover bg-center sm:bg-none">

      {/* Ambient inner glow */}
      <div className="absolute -top-40 -right-40 size-80 bg-brand-light-blue/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10 text-center mb-8">
        <h2 className="text-[34px] leading-[1.1] sm:leading-normal font-light mb-2 text-white tracking-tight">
          {copy("Pronto per iniziare?", "Ready to get started?")}
        </h2>
        <p className="text-sm sm:text-base text-brand-light-blue/80 font-normal">
          {copy("Compila il form per richiedere informazioni", "Get in touch to request information")}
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
          <p className="text-brand-light-blue/80">{copy("Grazie, ti contatteremo il prima possibile.", "Thank you. We’ll be in touch as soon as possible.")}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                  {error && <p role="alert">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col glass-stroke-input-wrapper">
              <input
                type="text"
                placeholder={copy("Nome", "First name")}
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full glass-stroke-input rounded-[12px] px-5 py-3.5 text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-brand-light-blue transition-colors text-sm"
              />
            </div>
            <div className="flex flex-col glass-stroke-input-wrapper">
              <input
                type="text"
                placeholder={copy("Cognome", "Last name")}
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
              placeholder={copy("Numero di telefono", "Phone number")}
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full glass-stroke-input rounded-[12px] px-5 py-3.5 text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-brand-light-blue transition-colors text-sm"
            />
          </div>

          <div className="glass-stroke-input-wrapper">
            <textarea
              placeholder={copy("Messaggio", "Message")}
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
              className="w-full bg-[#013167] text-white hover:bg-brand-light-blue hover:text-brand-dark-navy transition-all duration-300 text-base font-semibold py-4 rounded-[12px] shadow-[0_4px_15px_rgba(0,0,0,0.2)] hover:-translate-y-0.5 border border-white/10 cursor-pointer"
            >
              {copy("Invia Richiesta", "Send request")}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
