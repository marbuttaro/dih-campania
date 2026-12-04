import { isEnglish } from '../lib/language'

const english: Record<string,string> = {
  'Controlla nome, cognome, email e campi richiesti.': 'Check your name, email and all required fields.',
  'Troppe richieste. Riprova più tardi.': 'Too many requests. Please try again later.',
  'Controlla i dati, il messaggio e la presa visione dell’informativa.': 'Check your details, message and acknowledgement of the privacy notice.',
  'Questa scheda non è più disponibile nel catalogo.': 'This funding call is no longer available.',
  'La richiesta è cambiata. Invia nuovamente dal modulo.': 'Your request has changed. Please submit the form again.',
  'Numero non disponibile.': 'This issue is unavailable.',
  'Numero non valido.': 'Invalid issue.',
  'Inserisci nome, email valida e conferma la lettura dell’informativa.': 'Enter your name and a valid email address, and confirm that you have read the privacy notice.',
  'Richiesta troppo grande.': 'The request is too large.',
  'Richiesta troppo lunga.': 'The request is too long.',
}

/** The APIs return Italian messages. Keep unexpected server details out of the English interface. */
export function requestError(message: unknown, fallback: string) {
  if (typeof message !== 'string' || !message) return fallback
  return isEnglish() ? english[message] ?? fallback : message
}
