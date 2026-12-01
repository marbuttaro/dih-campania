import { createHandler } from '../server/infosfera.mjs'
import { deliver } from '../server/crm.mjs'

export default createHandler({ afterLead: async (db,email,issue) => {
  if (!process.env.HUBSPOT_FORM_INFOSFERA) return
  const {data} = await db.from('infosfera_leads').select('id').eq('email',email).eq('issue_id',issue).maybeSingle()
  if (data) await deliver(db,data.id)
} })
