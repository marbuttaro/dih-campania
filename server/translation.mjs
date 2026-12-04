import { createClient } from '@supabase/supabase-js'
import { parseFragment, serialize } from 'parse5'
import {
  PublicError,
  getOpenRouterKey,
  setOpenRouterKey,
  removeOpenRouterKey,
  translateBatch,
  translationModel
} from './openrouter.mjs'

const fieldNames = {
  articles: ['title', 'excerpt', 'featured_image_alt', 'event_location', 'seo_description'],
  bandi: ['titolo', 'ente', 'tipologia', 'requisiti', 'budget', 'noteTermini', 'coinvolgimentoDih'],
  calendar_events: ['title', 'description', 'location', 'report']
}
const protectedText =
  /(?:https?:\/\/|www\.)[^\s<>]+|[\w.%+-]+@[\w.-]+\.[a-z]{2,}|\[\/?[a-z][\w-]*(?:\s+[^\]\n]{0,800})?\]|\d+(?:[.,:/-]\d+)*/gi

function copyFields(source, keys) {
  return Object.fromEntries(keys.filter((k) => typeof source[k] === 'string').map((k) => [k, source[k]]))
}

export async function translateDraft(kind, source, translate) {
  if (!Object.hasOwn(fieldNames, kind) || !source || typeof source !== 'object' || Array.isArray(source))
    throw new PublicError(400, 'Tipo di contenuto o dati non validi.')
  const data = kind === 'bandi' ? source.scheda : source
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw new PublicError(400, 'Scheda non valida.')
  const copy = copyFields(data, fieldNames[kind])
  const inputs = new Map()
  const setters = []
  function localize(text, assign) {
    if (typeof text !== 'string' || !/\p{L}/u.test(text)) return
    // Split long paragraphs without breaking words. Keep the author's whitespace.
    const parts = text.match(/.{1,1800}(?:\s+|$)|\S+\s*|\s+/gsu) || [text]
    const translated = parts.map((part) => {
      const value = part.trim()
      if (!/\p{L}/u.test(value.replace(protectedText, ''))) return () => part
      if (!inputs.has(value)) {
        const protectedValues = []
        const masked = value.replace(protectedText, (match) => {
          protectedValues.push(match)
          return '⟦' + (protectedValues.length - 1) + '⟧'
        })
        inputs.set(value, { masked, protectedValues })
      }
      return () => part.replace(value, () => inputs.get(value).output)
    })
    setters.push(() => assign(translated.map((render) => render()).join('')))
  }
  function localizeHtml(html, assign) {
    const fragment = parseFragment(html)
    function visit(node) {
      if (['code', 'pre', 'style', 'script', 'svg', 'math'].includes(node.tagName)) return
      if (node.attrs?.some((attr) => attr.name === 'translate' && attr.value.toLowerCase() === 'no')) return
      if (node.nodeName === '#text')
        localize(node.value, (value) => {
          node.value = value
        })
      for (const attr of node.attrs || []) {
        if (['alt', 'title', 'aria-label'].includes(attr.name))
          localize(attr.value, (value) => {
            attr.value = value
          })
      }
      for (const child of node.childNodes || []) visit(child)
    }
    visit(fragment)
    setters.push(() => assign(serialize(fragment)))
  }
  for (const key of Object.keys(copy)) {
    const transform =
      kind === 'articles' && key === 'excerpt' && /<[a-z][^>]*>/i.test(copy[key]) ? localizeHtml : localize
    transform(copy[key], (value) => {
      copy[key] = value
    })
  }
  if (kind === 'articles' && typeof data.content_html === 'string') {
    localizeHtml(data.content_html, (html) => {
      copy.content_html = html
    })
  }
  const arrayKey = { articles: 'tags', bandi: 'abstract' }[kind]
  if (arrayKey && Array.isArray(data[arrayKey])) {
    copy[arrayKey] = data[arrayKey].map((v) => (typeof v === 'string' ? v : ''))
    copy[arrayKey].forEach((value, i) =>
      localize(value, (v) => {
        copy[arrayKey][i] = v
      })
    )
  }
  if (kind === 'bandi' && Array.isArray(data.pubblicazioni)) {
    if (data.pubblicazioni.some((p) => !p || typeof p !== 'object'))
      throw new PublicError(400, 'Pubblicazioni non valide.')
    copy.pubblicazioni = data.pubblicazioni.map((p) => ({
      wpId: p.wpId,
      slug: p.slug,
      data: p.data,
      titolo: p.titolo || ''
    }))
    for (const p of copy.pubblicazioni)
      localize(p.titolo, (v) => {
        p.titolo = v
      })
  }
  if (kind === 'calendar_events' && Array.isArray(data.photos)) {
    if (data.photos.some((p) => !p || typeof p.url !== 'string'))
      throw new PublicError(400, 'Foto non valide.')
    copy.photos = data.photos.map((photo) => ({ url: photo.url, caption: photo.caption || '' }))
    for (const p of copy.photos)
      localize(p.caption, (v) => {
        p.caption = v
      })
  }
  const batches = []
  let batch = [],
    size = 0
  for (const input of inputs.values()) {
    if (batch.length && (size + input.masked.length > 6500 || batch.length >= 45)) {
      batches.push(batch)
      batch = []
      size = 0
    }
    batch.push(input)
    size += input.masked.length
  }
  if (batch.length) batches.push(batch)
  // Limit in-flight calls. Nothing is written until the editor saves the draft.
  let failed = false
  async function worker() {
    while (!failed && batches.length) {
      const current = batches.shift()
      const results = await translate(current.map((x) => x.masked))
      if (results.length !== current.length) throw new PublicError(502, 'Numero di traduzioni non valido.')
      current.forEach((unit, i) => {
        const ids = Array.from(results[i].matchAll(/⟦(\d+)⟧/g), (m) => Number(m[1])).sort((a, b) => a - b)
        if (ids.length !== unit.protectedValues.length || ids.some((n, index) => n !== index))
          throw new PublicError(502, 'OpenRouter ha modificato numeri o riferimenti. Riprova la traduzione.')
        unit.output = results[i].replace(/⟦(\d+)⟧/g, (_, n) => unit.protectedValues[Number(n)])
      })
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(3, batches.length) }, async () => {
      try {
        await worker()
      } catch (error) {
        failed = true
        throw error
      }
    })
  )
  setters.forEach((apply) => apply())
  return kind === 'bandi' ? { scheda: copy } : copy
}

async function editorAllowed(auth) {
  const db = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY,
    { global: { headers: { Authorization: auth } }, auth: { persistSession: false } }
  )
  const { data, error } = await db.rpc('is_cms_editor')
  return !error && data === true
}

export function translationHandler(deps = {}) {
  const {
    allowed = editorAllowed,
    getKey = getOpenRouterKey,
    setKey = setOpenRouterKey,
    removeKey = removeOpenRouterKey,
    batch = translateBatch
  } = deps
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store')
    if (!['GET', 'POST', 'PUT', 'DELETE'].includes(req.method)) return res.status(405).end()
    const auth = req.headers.authorization || ''
    if (!/^Bearer \S+$/.test(auth)) return res.status(401).json({ error: 'Accedi alla redazione.' })
    try {
      if (!(await allowed(auth))) return res.status(403).json({ error: 'Accesso riservato alla redazione.' })
      if (req.method === 'GET')
        return res.status(200).json({ configured: !!(await getKey()), model: translationModel })
      if (req.method === 'DELETE') {
        await removeKey()
        return res.status(200).json({ configured: !!(await getKey()), model: translationModel })
      }
      if (!req.headers['content-type']?.startsWith('application/json')) return res.status(415).end()
      if (JSON.stringify(req.body ?? '').length > 600000)
        return res.status(413).json({ error: 'Contenuto troppo esteso per una singola traduzione.' })
      if (req.method === 'PUT') {
        await setKey(typeof req.body?.key === 'string' ? req.body.key.trim() : null)
        return res.status(200).json({ configured: true, model: translationModel })
      }
      const key = await getKey()
      if (!key) throw new PublicError(409, 'Configura la chiave OpenRouter nelle Impostazioni AI.')
      const en = await translateDraft(req.body?.kind, req.body?.source, (texts) => batch(texts, key))
      return res.status(200).json({ en })
    } catch (error) {
      const known = error instanceof PublicError
      return res
        .status(known ? error.status : 503)
        .json({ error: known ? error.message : 'Il servizio AI non è disponibile. Riprova.' })
    }
  }
}
