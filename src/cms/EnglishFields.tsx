import type { ArticleEnglish, BandoEnglish, EventEnglish } from '../lib/translations'
import type { Bando } from '../pages/bandi/bandiData'
import type { EventPhoto } from '../pages/eventi/eventsData'
import { ContentEditor } from './ContentEditor'

type EnglishField = { label: string; value?: string; rows?: number; onChange: (value: string) => void }
function EnglishField({ label, value = '', rows, onChange }: EnglishField) {
  return <label>{label} (EN)
    {rows ? <textarea lang="en" rows={rows} value={value} onChange={e => onChange(e.target.value)} />
      : <input lang="en" value={value} onChange={e => onChange(e.target.value)} />}
  </label>
}

export function ArticleEnglishFields({ value, onChange, busy, onBusyChange }: {
  value: ArticleEnglish; onChange: (value: ArticleEnglish) => void; busy: boolean; onBusyChange: (busy: boolean) => void
}) {
  return <>
    <EnglishField label="Titolo" value={value.title} onChange={title => onChange({ ...value, title })} />
    <EnglishField label="Sommario" rows={3} value={value.excerpt} onChange={excerpt => onChange({ ...value, excerpt })} />
    <div role="group" aria-label="Contenuto in inglese">
      <ContentEditor value={value.content_html || ''} onChange={content_html => onChange({ ...value, content_html })} imported disabled={busy} onBusyChange={onBusyChange} />
    </div>
    <EnglishField label="Testo alternativo" value={value.featured_image_alt} onChange={featured_image_alt => onChange({ ...value, featured_image_alt })} />
    <EnglishField label="Luogo" value={value.event_location} onChange={event_location => onChange({ ...value, event_location })} />
    <EnglishField label="Descrizione per i motori di ricerca" rows={2} value={value.seo_description} onChange={seo_description => onChange({ ...value, seo_description })} />
    <EnglishField label="Tag separati da virgole" value={value.tags?.join(', ')} onChange={text => onChange({ ...value, tags: text.split(',').map(s => s.trim()) })} />
  </>
}

type Publication = NonNullable<Bando['pubblicazioni']>[number]
export function GrantEnglishFields({ value, onChange, sources }: {
  value: BandoEnglish; onChange: (value: BandoEnglish) => void; sources: Publication[]
}) {
  const grant = value.scheda || {}
  const fields = [
    ['titolo', 'Titolo', 0], ['ente', 'Ente erogatore o promotore', 0], ['tipologia', 'Tipologia', 0],
    ['requisiti', 'Requisiti dei beneficiari', 3], ['budget', 'Budget e massimali', 2],
    ['noteTermini', 'Note sui termini', 3], ['coinvolgimentoDih', 'Supporto del DIH', 3],
  ] as const
  return <>
    {fields.map(([name, label, rows]) => <EnglishField key={name} label={label} rows={rows} value={grant[name]}
      onChange={text => onChange({ scheda: { ...grant, [name]: text } })} />)}
    <EnglishField label="Sintesi, un paragrafo per riga" rows={4} value={grant.abstract?.join('\n')}
      onChange={text => onChange({ scheda: { ...grant, abstract: text.split('\n') } })} />
    {sources.map((source, i) => <EnglishField key={i} label={'Titolo pubblicazione '+(i+1)}
      value={grant.pubblicazioni?.find(p => p.wpId === source.wpId)?.titolo}
      onChange={text => onChange({ scheda: { ...grant, pubblicazioni: sources.map((p,j) => ({
        ...p, titolo: j === i ? text : grant.pubblicazioni?.find(s => s.wpId === p.wpId)?.titolo || '',
      })) } })} />)}
  </>
}

export function EventEnglishFields({ value, onChange, photos }: {
  value: EventEnglish; onChange: (value: EventEnglish) => void; photos: EventPhoto[]
}) {
  return <>
    <EnglishField label="Titolo" value={value.title} onChange={title => onChange({ ...value, title })} />
    <EnglishField label="Descrizione" rows={4} value={value.description} onChange={description => onChange({ ...value, description })} />
    <EnglishField label="Luogo" value={value.location} onChange={location => onChange({ ...value, location })} />
    <EnglishField label="Resoconto" rows={6} value={value.report} onChange={report => onChange({ ...value, report })} />
    {photos.map((photo,i) => <EnglishField key={photo.url} label={'Didascalia foto '+(i+1)}
      value={value.photos?.find(p => p.url === photo.url)?.caption}
      onChange={text => onChange({ ...value, photos: photos.map(p => ({
        url:p.url, caption:p.url === photo.url ? text : value.photos?.find(item => item.url === p.url)?.caption || '',
      })) })} />)}
  </>
}
