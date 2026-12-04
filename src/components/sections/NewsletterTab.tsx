import { copy } from '../../i18n/copy'
import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Check, Mail, X } from 'lucide-react'
import { Checkbox, Field, NavButton } from '@/pages/innova-co/SolutionRequestModal'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// La newsletter non è ancora attiva: il popup mostra l'avviso "in arrivo".
// Rimettere a true per riattivare il form di iscrizione (nome, cognome, mail).
const NEWSLETTER_ATTIVA = false

// Linguetta fissa sul bordo destro che apre il form di iscrizione alla newsletter
export function NewsletterTab() {
  const [open, setOpen] = useState(false)
  const [nome, setNome] = useState('')
  const [cognome, setCognome] = useState('')
  const [email, setEmail] = useState('')
  const [consensoPrivacy, setConsensoPrivacy] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const resetAndClose = () => {
    setOpen(false)
    setTimeout(() => {
      setNome('')
      setCognome('')
      setEmail('')
      setConsensoPrivacy(false)
      setSubmitted(false)
    }, 300)
  }

  const canSubmit =
    nome.trim() !== '' && cognome.trim() !== '' && EMAIL_PATTERN.test(email.trim()) && consensoPrivacy

  const handleSubmit = () => {
    if (!canSubmit) return
    setSubmitted(true)
    setTimeout(resetAndClose, 2500)
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) resetAndClose()
        else setOpen(true)
      }}
    >
      <Dialog.Trigger asChild>
        {/* Da computer: linguetta sul bordo destro. Su telefono e tablet: solo icona tonda in basso a destra */}
        <button
          type="button"
          aria-label={copy("Iscriviti alla newsletter", "Subscribe to the newsletter")}
          className="fixed z-40 flex items-center justify-center bg-brand-light-blue text-brand-navy font-bold text-sm shadow-[0_10px_30px_rgba(0,25,51,0.25)] transition-colors hover:bg-white max-lg:bottom-[max(1.25rem,env(safe-area-inset-bottom))] max-lg:right-4 max-lg:size-[54px] max-lg:rounded-full lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:flex-col lg:gap-3 lg:rounded-l-xl lg:px-3 lg:py-5"
        >
          <Mail className="size-[22px] lg:size-5 shrink-0 lg:-rotate-90" />
          <span aria-hidden="true" className="hidden lg:block [writing-mode:vertical-rl] rotate-180 whitespace-nowrap">
            {copy("Iscriviti alla newsletter", "Subscribe to the newsletter")}
          </span>
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-brand-dark-navy/60 backdrop-blur-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-[520px] max-h-[88vh] overflow-y-auto overflow-x-hidden rounded-[32px] sm:rounded-[40px] bg-brand-surface p-8 sm:p-12 shadow-[0_30px_60px_rgba(0,25,51,0.18),0_10px_25px_rgba(0,25,51,0.08)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <Dialog.Close className="absolute right-6 top-6 sm:right-8 sm:top-8 inline-flex items-center justify-center size-9 rounded-xl bg-brand-ice text-brand-navy/60 hover:text-brand-navy shadow-[-2px_-2px_6px_rgba(255,255,255,0.8),2px_2px_6px_rgba(164,177,188,0.45)] transition-colors">
            <X className="size-4" />
            <span className="sr-only">{copy("Chiudi", "Close")}</span>
          </Dialog.Close>

          {!NEWSLETTER_ATTIVA ? (
            <div className="text-center pt-8 pb-4 sm:pt-4 flex flex-col items-center justify-center">
              <div className="size-16 rounded-full bg-brand-light-blue/20 flex items-center justify-center mb-6 border border-brand-light-blue/40">
                <Mail className="size-7 text-brand-navy" strokeWidth={2} />
              </div>
              <Dialog.Title className="text-3xl sm:text-4xl font-light text-brand-navy mb-4">
                {copy("La newsletter è in arrivo", "Our newsletter is coming soon")}
              </Dialog.Title>
              <Dialog.Description className="text-brand-dark-navy/70 max-w-[380px]">
                {copy("Stiamo preparando la newsletter del Campania DIH. A breve potrai iscriverti per ricevere aggiornamenti su bandi, eventi e servizi per la trasformazione digitale delle imprese.", "The Campania DIH newsletter is in preparation. You’ll soon be able to sign up for updates on funding calls, events and services for digital transformation.")}
              </Dialog.Description>
            </div>
          ) : submitted ? (
            <div className="text-center py-10 flex flex-col items-center justify-center">
              <div className="size-16 rounded-full bg-brand-light-blue/20 flex items-center justify-center mb-5 border border-brand-light-blue/40">
                <Check className="size-8 text-brand-navy" strokeWidth={2.5} />
              </div>
              <Dialog.Title className="text-2xl font-semibold text-brand-navy mb-2">
                {copy("Iscrizione completata!", "You’re subscribed!")}
              </Dialog.Title>
              <Dialog.Description className="text-brand-dark-navy/70">
                {copy("Grazie, riceverai le ultime novità del Campania DIH.", "Thank you. You’ll receive the latest news from Campania DIH.")}
              </Dialog.Description>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSubmit()
              }}
            >
              <Dialog.Title className="text-3xl sm:text-4xl font-light text-brand-navy text-center mb-3 mt-6 sm:mt-2">
                {copy("Iscriviti alla newsletter", "Subscribe to the newsletter")}
              </Dialog.Title>
              <Dialog.Description className="text-center text-brand-dark-navy/60 mb-8">
                {copy("Compila il form e resta aggiornato sulle ultime novità del Campania DIH", "Sign up for the latest news from Campania DIH")}
              </Dialog.Description>

              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label={copy("Nome", "First name")} value={nome} onChange={setNome} />
                  <Field label={copy("Cognome", "Last name")} value={cognome} onChange={setCognome} />
                </div>
                <Field label={copy("Mail", "Email")} value={email} onChange={setEmail} type="email" />

                <Checkbox
                  checked={consensoPrivacy}
                  onChange={() => setConsensoPrivacy((v) => !v)}
                  className="italic"
                >
                  {copy("Dichiaro di aver letto e compreso l'Informativa sul trattamento dei dati personali ai sensi del Regolamento (UE) 2016/679 (GDPR) e acconsento al trattamento dei dati per l'invio della newsletter.", "I declare that I have read and understood the Privacy Policy pursuant to Regulation (EU) 2016/679 (GDPR) and consent to the processing of data for the sending of the newsletter.")}{' '}
                  <span className="font-bold not-italic">{copy("Visualizza informativa Privacy.", "Read the privacy notice.")}</span>
                </Checkbox>
              </div>

              <div className="flex justify-end mt-10">
                <NavButton direction="forward" onClick={handleSubmit} disabled={!canSubmit}>
                  {copy("Iscriviti", "Subscribe")}
                </NavButton>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
