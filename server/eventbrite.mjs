import { createClient } from '@supabase/supabase-js'

export async function readEvent(id, token, send = fetch) {
  if (!/^\d{5,20}$/.test(id)) throw new Error('ID evento non valido.')
  const get = async path => {
    const response = await send('https://www.eventbriteapi.com/v3/'+path,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(7000)})
    if (!response.ok) throw new Error('Evento non disponibile per questo account Eventbrite.')
    return response.json()
  }
  const event = await get('events/'+id+'/?expand=venue')
  let continuation = ''
  let owned = false
  do {
    const result = await get('users/me/organizations/'+(continuation ? '?continuation='+encodeURIComponent(continuation) : ''))
    owned = result.organizations.some(org => String(org.id) === String(event.organization_id))
    continuation = result.pagination?.has_more_items ? result.pagination.continuation : ''
  } while (!owned && continuation)
  if (!owned) throw new Error('L’evento appartiene a un altro organizzatore.')
  const start = event.start?.utc
  if (!start) throw new Error('Data evento non disponibile.')
  const dt = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(start)).split(' ')
  return {title:event.name.text,date:dt[0],time:dt[1],description:event.summary || '',location:event.online_event ? 'Online' : (event.venue?.name || ''),
    image:event.logo?.url || '/assets/events_bg.jpg',registration_url:event.status === 'live' && event.listed ? event.url : ''}
}
export async function eventbriteHandler(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  if (req.method !== 'GET') return res.status(405).end()
  const auth = req.headers.authorization || ''
  if (!auth.startsWith('Bearer ')) return res.status(401).end()
  try {
    const db = createClient(process.env.SUPABASE_URL,process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY,{global:{headers:{Authorization:auth}},auth:{persistSession:false}})
    const {data,error} = await db.rpc('is_cms_editor')
    if (!data || error) return res.status(403).end()
    if (!process.env.EVENTBRITE_PRIVATE_TOKEN) return res.status(503).json({error:'Importazione in attesa del collegamento organizzatore. Puoi inserire i dati e il link pubblico Eventbrite.'})
    return res.status(200).json(await readEvent(String(req.query.id),process.env.EVENTBRITE_PRIVATE_TOKEN))
  } catch (e) { return res.status(400).json({error:e.message?.startsWith('Evento ') || e.message?.startsWith('ID ') || e.message?.startsWith('L’evento') ? e.message : 'Importazione Eventbrite non riuscita.'}) }
}
