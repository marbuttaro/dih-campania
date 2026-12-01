import { useEffect, useState } from 'react'
import { requireSupabase } from '../lib/supabase'

type Request = {id:string; kind:string; source:string; firstname:string; lastname:string; email:string; phone:string; message:string; created_at:string; sent_at:string|null}
const names: Record<string,string> = {contatto:'Contatto generico',servizio:'Servizio',partner:'Adesione Innova.co',soluzione:'Richiesta soluzione Innova.co',infosfera:'Infosfera'}
export function CrmRequests() {
  const [page,setPage] = useState(0)
  const [result,setResult] = useState<{rows:Request[];count:number} | null>(null)
  const [error,setError] = useState('')
  useEffect(() => {
    let alive=true
    requireSupabase().from('crm_requests').select('id,kind,source,firstname,lastname,email,phone,message,created_at,sent_at',{count:'exact'}).order('created_at',{ascending:false}).order('id').range(page*20,page*20+19)
      .then(({data,error,count})=>{ if (!alive) return
        if (error) setError('Impossibile caricare le richieste.')
        else {setResult({rows:data as Request[],count:count || 0});setError('')}
      })
    return ()=>{alive=false}
  },[page])
  return <section className="space-y-4"><h1 className="text-3xl">Richieste di contatto</h1>
    {error && <p role="alert" className="error">{error}</p>}{!result && !error && <p>Caricamento…</p>}
    {result && <><p>{result.count} richieste</p>{result.rows.map(row=><details key={row.id} className="panel">
      <summary>{names[row.kind]} · {row.firstname} {row.lastname} · {new Date(row.created_at).toLocaleDateString('it-IT')} · {row.sent_at ? 'Ricevuta da HubSpot' : 'In attesa di HubSpot'}</summary>
      <p>{row.email} {row.phone}</p><p className="text-sm">{row.source}</p><p className="whitespace-pre-wrap break-words my-4">{row.message}</p>
    </details>)}<nav className="flex gap-4"><button disabled={!page} onClick={()=>setPage(v=>v-1)}>Precedente</button><button disabled={(page+1)*20>=result.count} onClick={()=>setPage(v=>v+1)}>Successiva</button></nav></>}
  </section>
}
