import { requireSupabase } from '../lib/supabase'

export type AiSettings = { configured: boolean; model: string }

export async function translationRequest<T>(method: 'GET' | 'PUT' | 'POST' | 'DELETE', payload?: unknown, signal?: AbortSignal): Promise<T> {
  const { data } = await requireSupabase().auth.getSession()
  if (!data.session) throw new Error('La sessione è scaduta. Accedi alla redazione e riprova.')
  const response = await fetch('/api/translation', {
    method,
    headers: {
      Authorization: 'Bearer ' + data.session.access_token,
      ...(payload !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: payload === undefined ? undefined : JSON.stringify(payload),
    cache: 'no-store',
    signal,
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    throw new Error(typeof result?.error === 'string' ? result.error : 'Servizio di traduzione non disponibile. Riprova.')
  }
  return result
}
