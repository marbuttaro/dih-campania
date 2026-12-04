import { useId, useRef, useState, type ReactNode } from 'react'
import { translationRequest } from './translationApi'

type Props<T> = {
  kind: 'articles' | 'bandi' | 'calendar_events'
  source: () => object
  onChange: (value: T) => void
  onBusyChange: (busy: boolean) => void
  disabled: boolean
  children: ReactNode
}

export function TranslationPanel<T>({ kind, source, onChange, onBusyChange, disabled, children }: Props<T>) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [revision, setRevision] = useState(0)
  const pending = useRef(false)

  async function translate() {
    if (pending.current || disabled) return
    pending.current = true
    try {
      // Read uncontrolled Italian inputs before disabling their fieldset.
      const current = source()
      setGenerating(true); onBusyChange(true); setError(''); setNotice('')
      const { en } = await translationRequest<{ en: T }>('POST', { kind, source: current })
      if (!en || typeof en !== 'object') throw new Error('La traduzione ricevuta è incompleta. Riprova.')
      onChange(en); setRevision(value => value + 1); setOpen(true)
      setNotice('Traduzione pronta. Rileggila e salva la scheda per applicarla.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Traduzione non riuscita.')
    } finally {
      pending.current = false; setGenerating(false); onBusyChange(false)
    }
  }

  return <section className="panel space-y-4" aria-labelledby={id+'-heading'}>
    <div className="flex flex-wrap justify-between items-center gap-3">
      <h2 id={id+'-heading'} className="text-xl">Versione inglese</h2>
      <button type="button" disabled={disabled || generating} onClick={translate}>{generating ? 'Traduzione in corso…' : 'Traduci con AI'}</button>
    </div>
    <p className="text-sm">Genera l’inglese dai testi italiani attuali oppure modifica la traduzione a mano. Il salvataggio della scheda applica entrambe le versioni.</p>
    <button type="button" className="secondary" disabled={disabled || generating} aria-expanded={open} aria-controls={id} onClick={() => setOpen(v => !v)}>
      {open ? 'Nascondi campi inglesi' : 'Modifica campi inglesi'}
    </button>
    {generating && <p role="status">Preparazione della versione inglese…</p>}
    {error && <p role="alert" className="error">{error} <a className="underline" href="/admin?sezione=impostazioni" target="_blank" rel="noopener noreferrer">Impostazioni OpenRouter</a></p>}
    {notice && <p role="status" className="success">{notice}</p>}
    <div id={id} hidden={!open}>{open && <fieldset key={revision} disabled={disabled || generating} className="space-y-4">{children}</fieldset>}</div>
  </section>
}
