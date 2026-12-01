import { useContactRequest } from '@/lib/useContactRequest'
import { useEffect, useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, Check, ChevronDown, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TIPOLOGIA_PARTNER_OPTIONS } from './partnerOptions'

type Step = 1 | 2 | 3

interface FormState {
  denominazione: string
  legaleRappresentante: string
  cf: string
  sedeLegaleVia: string
  sedeLegaleCitta: string
  sedeLegaleProvincia: string
  sedeLegaleCap: string
  sedeOperativaVia: string
  sedeOperativaCitta: string
  sedeOperativaProvincia: string
  sedeOperativaCap: string
  tipologia: string
  presentazioneAziendale: string
  sitoWeb: string
  descrizioneEsigenza: string
  tecnologiaRichiesta: string
  attivitaSvolte: string
  altreInformazioni: string
  nome: string
  cognome: string
  ruolo: string
  telefono: string
  email: string
  iscrizioneConfindustria: 'iscritto' | 'non_iscritto' | null
  associazioneTerritoriale: string
  consensoDati: boolean
  consensoPrivacy: boolean
}

const INITIAL_STATE: FormState = {
  denominazione: '',
  legaleRappresentante: '',
  cf: '',
  sedeLegaleVia: '',
  sedeLegaleCitta: '',
  sedeLegaleProvincia: '',
  sedeLegaleCap: '',
  sedeOperativaVia: '',
  sedeOperativaCitta: '',
  sedeOperativaProvincia: '',
  sedeOperativaCap: '',
  tipologia: '',
  presentazioneAziendale: '',
  sitoWeb: '',
  descrizioneEsigenza: '',
  tecnologiaRichiesta: '',
  attivitaSvolte: '',
  altreInformazioni: '',
  nome: '',
  cognome: '',
  ruolo: '',
  telefono: '',
  email: '',
  iscrizioneConfindustria: null,
  associazioneTerritoriale: '',
  consensoDati: false,
  consensoPrivacy: false,
}

export function Field({
  label,
  value,
  onChange,
  className,
  type = 'text',
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  className?: string
  type?: string
  options?: string[]
}) {
  const fieldClassName =
    'w-full bg-brand-ice rounded-lg px-4 py-3 text-brand-dark-navy placeholder:text-brand-navy/30 border-0 shadow-[inset_2px_2px_5px_rgba(164,177,188,0.35),inset_-2px_-2px_5px_rgba(255,255,255,0.7)] focus:outline-none focus:ring-2 focus:ring-brand-light-blue/50 transition-shadow'

  return (
    <label className={cn('block', className)}>
      <span className="block text-sm font-semibold text-brand-navy mb-2">{label}</span>
      {options ? (
        <div className="relative">
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(
              fieldClassName,
              'appearance-none pr-10 cursor-pointer',
              !value && 'text-brand-navy/30',
            )}
          >
            <option value="" disabled>
              Seleziona...
            </option>
            {options.map((opt) => (
              <option key={opt} value={opt} className="text-brand-dark-navy">
                {opt}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 size-4 text-brand-navy/50" />
        </div>
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={fieldClassName}
        />
      )}
    </label>
  )
}

export function Checkbox({
  checked,
  onChange,
  children,
  className,
}: {
  checked: boolean
  onChange: () => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <label
      onClick={(e) => {
        e.preventDefault()
        onChange()
      }}
      className={cn('flex items-start gap-3 cursor-pointer select-none', className)}
    >
      <span
        className={cn(
          'mt-0.5 shrink-0 size-5 rounded-md flex items-center justify-center transition-colors',
          checked
            ? 'bg-brand-navy'
            : 'bg-brand-ice shadow-[inset_1px_1px_3px_rgba(164,177,188,0.4),inset_-1px_-1px_3px_rgba(255,255,255,0.7)]',
        )}
      >
        {checked && <Check className="size-3.5 text-white" strokeWidth={3} />}
      </span>
      <span className="text-sm text-brand-dark-navy/85 leading-relaxed">{children}</span>
    </label>
  )
}

export function NavButton({
  direction,
  children,
  onClick,
  disabled,
}: {
  direction: 'back' | 'forward'
  children: React.ReactNode
  onClick: () => void
  disabled?: boolean
}) {
  const icon =
    direction === 'back' ? (
      <ArrowLeft className="size-4" />
    ) : (
      <ArrowRight className="size-4" />
    )
  const arrowButton = (
    <span
      className={cn(
        'inline-flex items-center justify-center size-9 rounded-xl bg-brand-ice text-brand-light-blue shadow-[-2px_-2px_6px_rgba(255,255,255,0.8),2px_2px_6px_rgba(164,177,188,0.45)]',
        disabled && 'opacity-40',
      )}
    >
      {icon}
    </span>
  )

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center gap-3 font-semibold text-brand-dark-navy transition-opacity',
        disabled ? 'opacity-40 cursor-not-allowed' : 'hover:opacity-80',
      )}
    >
      {direction === 'back' && arrowButton}
      <span>{children}</span>
      {direction === 'forward' && arrowButton}
    </button>
  )
}

export function SolutionRequestModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [step, setStep] = useState<Step>(1)
  const [form, setForm] = useState<FormState>(INITIAL_STATE)
  const { send, sending, error } = useContactRequest('soluzione')
  const [submitted, setSubmitted] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 })
  }, [step])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const toggleIscrizione = (value: 'iscritto' | 'non_iscritto') =>
    setForm((f) => ({
      ...f,
      iscrizioneConfindustria: f.iscrizioneConfindustria === value ? null : value,
    }))

  const resetAndClose = () => {
    if (sending) return
    onOpenChange(false)
    setTimeout(() => {
      setStep(1)
      setForm(INITIAL_STATE)
      setSubmitted(false)
    }, 300)
  }

  const canSubmit = form.consensoDati && form.consensoPrivacy

  const handleSubmit = async () => {
    if (!canSubmit || !await send(form)) return
    setSubmitted(true)
    setTimeout(resetAndClose, 2500)
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) resetAndClose()
        else onOpenChange(next)
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-white/40 backdrop-blur-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          ref={contentRef}
          className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-[820px] max-h-[88vh] overflow-y-auto overflow-x-hidden rounded-[32px] sm:rounded-[40px] bg-brand-surface p-8 sm:p-14 shadow-[0_30px_60px_rgba(0,25,51,0.18),0_10px_25px_rgba(0,25,51,0.08)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          <Dialog.Close className="absolute right-6 top-6 sm:right-8 sm:top-8 inline-flex items-center justify-center size-9 rounded-xl bg-brand-ice text-brand-navy/60 hover:text-brand-navy shadow-[-2px_-2px_6px_rgba(255,255,255,0.8),2px_2px_6px_rgba(164,177,188,0.45)] transition-colors">
            <X className="size-4" />
            <span className="sr-only">Chiudi</span>
          </Dialog.Close>

          <Dialog.Title className="sr-only">Richiesta di supporto della Community Innova.CO</Dialog.Title>
          <Dialog.Description className="sr-only">
            Form in più passaggi per richiedere supporto o una soluzione alla community Innova.CO
          </Dialog.Description>

          {submitted ? (
            <div className="text-center py-16 flex flex-col items-center justify-center">
              <div className="size-16 rounded-full bg-brand-light-blue/20 flex items-center justify-center mb-5 border border-brand-light-blue/40">
                <Check className="size-8 text-brand-navy" strokeWidth={2.5} />
              </div>
              <h3 className="text-2xl font-semibold text-brand-navy mb-2">
                Richiesta Inviata!
              </h3>
              <p className="text-brand-dark-navy/70">
                Grazie per la tua richiesta, ti ricontatteremo il prima possibile.
              </p>
            </div>
          ) : (
            <>
              {step === 1 && (
                <div>
                  <h2 className="text-3xl sm:text-4xl font-light text-brand-navy text-center mb-10">
                    Anagrafica
                  </h2>

                  <div className="space-y-5">
                    <Field
                      label="Denominazione"
                      value={form.denominazione}
                      onChange={(v) => set('denominazione', v)}
                    />
                    <Field
                      label="Legale Rappresentante"
                      value={form.legaleRappresentante}
                      onChange={(v) => set('legaleRappresentante', v)}
                    />
                    <Field label="C.F." value={form.cf} onChange={(v) => set('cf', v)} />

                    <div className="pt-2">
                      <h3 className="text-sm font-semibold text-brand-navy mb-4">Sede Legale</h3>
                      <div className="space-y-4">
                        <Field label="Via" value={form.sedeLegaleVia} onChange={(v) => set('sedeLegaleVia', v)} />
                        <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr] gap-4">
                          <Field label="Città" value={form.sedeLegaleCitta} onChange={(v) => set('sedeLegaleCitta', v)} />
                          <Field label="Provincia" value={form.sedeLegaleProvincia} onChange={(v) => set('sedeLegaleProvincia', v)} />
                          <Field label="CAP" value={form.sedeLegaleCap} onChange={(v) => set('sedeLegaleCap', v)} />
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <h3 className="text-sm font-semibold text-brand-navy mb-4">Sede Operativa</h3>
                      <div className="space-y-4">
                        <Field label="Via" value={form.sedeOperativaVia} onChange={(v) => set('sedeOperativaVia', v)} />
                        <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr] gap-4">
                          <Field label="Città" value={form.sedeOperativaCitta} onChange={(v) => set('sedeOperativaCitta', v)} />
                          <Field label="Provincia" value={form.sedeOperativaProvincia} onChange={(v) => set('sedeOperativaProvincia', v)} />
                          <Field label="CAP" value={form.sedeOperativaCap} onChange={(v) => set('sedeOperativaCap', v)} />
                        </div>
                      </div>
                    </div>

                    <Field
                      label="Tipologia"
                      value={form.tipologia}
                      onChange={(v) => set('tipologia', v)}
                      options={TIPOLOGIA_PARTNER_OPTIONS}
                      className="pt-2"
                    />

                    <Field
                      label="Breve presentazione aziendale"
                      value={form.presentazioneAziendale}
                      onChange={(v) => set('presentazioneAziendale', v)}
                    />

                    <Field
                      label="Sito web"
                      value={form.sitoWeb}
                      onChange={(v) => set('sitoWeb', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-12">
                    <NavButton direction="back" onClick={resetAndClose}>
                      Indietro
                    </NavButton>
                    <NavButton direction="forward" onClick={() => setStep(2)}>
                      Avanti
                    </NavButton>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="text-3xl sm:text-4xl font-light text-brand-navy text-center mb-2">
                    Informazioni Generali
                  </h2>
                  <p className="text-center text-brand-dark-navy/60 mb-10">
                    del richiedente e della sua attività
                  </p>

                  <div className="space-y-5">
                    <Field
                      label="Breve descrizione dell'esigenza o dell'idea da condividere"
                      value={form.descrizioneEsigenza}
                      onChange={(v) => set('descrizioneEsigenza', v)}
                    />
                    <Field
                      label="Tecnologia per cui si richiedono informazioni o per cui si ricercano partner"
                      value={form.tecnologiaRichiesta}
                      onChange={(v) => set('tecnologiaRichiesta', v)}
                    />
                    <Field
                      label="Attività già svolte e tecnologie in uso"
                      value={form.attivitaSvolte}
                      onChange={(v) => set('attivitaSvolte', v)}
                    />
                    <Field
                      label="Altre informazioni"
                      value={form.altreInformazioni}
                      onChange={(v) => set('altreInformazioni', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-12">
                    <NavButton direction="back" onClick={() => setStep(1)}>
                      Indietro
                    </NavButton>
                    <NavButton direction="forward" onClick={() => setStep(3)}>
                      Avanti
                    </NavButton>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="text-3xl sm:text-4xl font-light text-brand-navy text-center mb-2">
                    Riferimenti
                  </h2>
                  <p className="text-center text-brand-dark-navy/60 mb-10">Referente operativo</p>

                  <div className="space-y-5">
                    <Field label="Nome" value={form.nome} onChange={(v) => set('nome', v)} />
                    <Field label="Cognome" value={form.cognome} onChange={(v) => set('cognome', v)} />
                    <Field label="Ruolo" value={form.ruolo} onChange={(v) => set('ruolo', v)} />
                    <Field
                      label="Numero di Telefono"
                      value={form.telefono}
                      onChange={(v) => set('telefono', v)}
                      type="tel"
                    />
                    <Field label="Mail" value={form.email} onChange={(v) => set('email', v)} type="email" />

                    <div className="pt-2">
                      <h3 className="text-sm font-semibold text-brand-navy mb-4">Il richiedente è:</h3>
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <Checkbox
                            checked={form.iscrizioneConfindustria === 'iscritto'}
                            onChange={() => toggleIscrizione('iscritto')}
                            className="shrink-0"
                          >
                            iscritto alla Associazione Territoriale di Confindustria – indicare quale
                          </Checkbox>
                          {form.iscrizioneConfindustria === 'iscritto' && (
                            <Field
                              label=""
                              value={form.associazioneTerritoriale}
                              onChange={(v) => set('associazioneTerritoriale', v)}
                              className="flex-1 min-w-[160px] [&>span]:hidden"
                            />
                          )}
                        </div>
                        <Checkbox
                          checked={form.iscrizioneConfindustria === 'non_iscritto'}
                          onChange={() => toggleIscrizione('non_iscritto')}
                        >
                          non iscritto a nessuna Associazione Territoriale di Confindustria
                        </Checkbox>
                      </div>
                    </div>

                    <div className="pt-4 space-y-4">
                      <Checkbox
                        checked={form.consensoDati}
                        onChange={() => set('consensoDati', !form.consensoDati)}
                        className="italic"
                      >
                        Dichiaro di essere autorizzato a fornire i dati dell'azienda e i propri
                        dati di contatto per le finalità connesse alla richiesta di supporto alla
                        Community.
                      </Checkbox>
                      <Checkbox
                        checked={form.consensoPrivacy}
                        onChange={() => set('consensoPrivacy', !form.consensoPrivacy)}
                        className="italic"
                      >
                        Dichiaro di aver letto e compreso l'Informativa sul trattamento dei dati
                        personali ai sensi del Regolamento (UE) 2016/679 (GDPR) e acconsento al
                        trattamento dei dati per le finalità connesse alla gestione della
                        richiesta di supporto alla Community.{' '}
                        <span className="font-bold not-italic">Visualizza informativa Privacy.</span>
                      </Checkbox>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-12">
                    <NavButton direction="back" onClick={() => setStep(2)}>
                      Indietro
                    </NavButton>
                    {error && <p role="alert">{error}</p>}
                    <NavButton direction="forward" onClick={handleSubmit} disabled={sending || !canSubmit}>
                      Invia la tua richiesta
                    </NavButton>
                  </div>
                </div>
              )}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
