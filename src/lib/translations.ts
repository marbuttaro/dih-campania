// English overlays contain editorial copy only. Identity, links, financial values
// and workflow state always come from the original record.
import type { Bando } from '../pages/bandi/bandiData'
import type { EventPhoto } from '../pages/eventi/eventsData'

export const articleTextKeys = ['title','excerpt','content_html','featured_image_alt','event_location','seo_description'] as const
export const grantTextKeys = ['titolo','ente','tipologia','requisiti','budget','noteTermini','coinvolgimentoDih'] as const
export const eventTextKeys = ['title','description','location','report'] as const
export type ArticleEnglish = Partial<Record<typeof articleTextKeys[number], string> & { tags: string[] }>
export type BandoEnglish = { scheda?: Partial<Pick<Bando,typeof grantTextKeys[number] | 'abstract' | 'pubblicazioni'>> }
export type EventEnglish = Partial<Record<typeof eventTextKeys[number], string> & { photos: EventPhoto[] }>

function textFields<K extends string>(keys: readonly K[], source?: Partial<Record<K,string>> | null) {
  const copy: Partial<Record<K,string>> = {}
  for (const key of keys) {
    const value = source?.[key]
    if (typeof value === 'string' && value.trim()) copy[key] = value
  }
  return copy
}
export function englishArticle<T extends {en?: ArticleEnglish | null}>(row:T): T {
  return {...row, ...textFields(articleTextKeys,row.en), ...(row.en?.tags?.length && {tags:row.en.tags})}
}
export function englishGrant(row: Omit<Bando,'id'>, en?: BandoEnglish | null) {
  const copy = en?.scheda
  if (!copy) return row
  return {...row,...textFields(grantTextKeys,copy),
    abstract: copy.abstract?.some(text => text.trim()) ? copy.abstract.filter(text => text.trim()) : row.abstract,
    pubblicazioni:row.pubblicazioni?.map(publication => ({...publication,
      titolo:copy.pubblicazioni?.find(p => p.wpId === publication.wpId)?.titolo || publication.titolo}))}
}
export function englishEvent<T extends {en?: EventEnglish | null;photos?: EventPhoto[]}>(row:T): T {
  return {...row,...textFields(eventTextKeys,row.en),
    ...(row.photos && {photos:row.photos.map(photo=>({...photo,caption:row.en?.photos?.find(p=>p.url === photo.url)?.caption || photo.caption}))})}
}
