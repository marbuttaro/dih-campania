import { useEffect, useState, type FormEvent } from 'react'
import { confirmAction } from './dialogs'
import { translationRequest, type AiSettings as Configuration } from './translationApi'

export function AiSettings() {
  const [config, setConfig] = useState<Configuration | null>(null)
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    translationRequest<Configuration>('GET', undefined, controller.signal).then(result => {
      if (!controller.signal.aborted) setConfig(result)
    }).catch(() => {
      if (!controller.signal.aborted) setError('Impossibile leggere lo stato di OpenRouter.')
    })
    return () => controller.abort()
  }, [revision])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!key.trim() || !config || busy) return
    setBusy(true); setError(''); setNotice('')
    try {
      await translationRequest('PUT', { key: key.trim() })
      setKey('')
      setConfig({ ...config, configured: true })
      setNotice('Chiave OpenRouter salvata.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Salvataggio non riuscito.')
    } finally { setBusy(false) }
  }

  async function remove() {
    if (busy || !config?.configured) return
    if (!await confirmAction('Rimuovere la chiave OpenRouter del progetto? Le nuove traduzioni AI richiederanno una chiave configurata.')) return
    setBusy(true); setError(''); setNotice('')
    try {
      setConfig(await translationRequest<Configuration>('DELETE'))
      setKey('')
      setNotice('Chiave OpenRouter rimossa.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Rimozione non riuscita.')
    } finally { setBusy(false) }
  }

  return <section className="space-y-5">
    <h1 className="text-3xl">Impostazioni</h1>
    <form className="panel max-w-2xl space-y-4" onSubmit={save}>
      <h2 className="text-xl">OpenRouter</h2>
      <p>La chiave del progetto viene custodita sul server e utilizzata per le traduzioni della redazione.</p>
      {config && <div className="space-y-1">
        <p>Stato della chiave: <strong>{config.configured ? 'Configurata' : 'Da configurare'}</strong></p>
        <p>Modello di traduzione: <code>{config.model}</code></p>
      </div>}
      {!config && !error && <p role="status">Caricamento impostazioni…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p className="success" role="status">{notice}</p>}
      {!config && error && <button type="button" className="secondary" onClick={() => { setError(''); setRevision(r => r + 1) }}>Riprova</button>}
      {config && <fieldset className="space-y-3" disabled={busy}>
        <label>{config.configured ? 'Nuova chiave API OpenRouter' : 'Chiave API OpenRouter'}
          <input type="password" autoComplete="new-password" spellCheck={false} required value={key} onChange={e => setKey(e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-3">
          <button disabled={!key.trim()}>{config.configured ? 'Sostituisci chiave' : 'Salva chiave'}</button>
          {config.configured && <button className="secondary" type="button" onClick={remove}>Rimuovi chiave</button>}
        </div>
      </fieldset>}
    </form>
  </section>
}
