import { requestError } from '../i18n/requestError'
import { copy } from '../i18n/copy'
import { useRef, useState } from 'react'

export function useContactRequest(kind: 'contatto' | 'servizio' | 'partner' | 'soluzione') {
  const [sending,setSending] = useState(false)
  const [error,setError] = useState('')
  const pending = useRef(false)
  const attempt = useRef({ payload:'', id:'' })
  const send = async (fields: object) => {
    if (pending.current) return false
    pending.current = true
    setSending(true)
    setError('')
    try {
      const payload = JSON.stringify({kind, source:window.location.pathname, fields})
      if (attempt.current.payload !== payload) attempt.current = {payload,id:crypto.randomUUID()}
      const result = await fetch('/api/richieste',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...JSON.parse(payload),id:attempt.current.id})})
      const data = await result.json()
      if (!result.ok || !data.received) throw new Error(requestError(data.error, copy('Invio non riuscito. Riprova.', "Couldn’t send your request. Please try again.")))
      attempt.current = {payload:'',id:''}
      return true
    } catch (e) {
      setError(e instanceof Error && !(e instanceof SyntaxError) && !(e instanceof TypeError) ? e.message : copy('Invio non riuscito. Puoi riprovare senza ricompilare i campi.', "We couldn’t send your request. Your entries are still here, so you can try again."))
      return false
    } finally { pending.current = false; setSending(false) }
  }
  return {send,sending,error}
}
