import { beforeAll, afterAll, describe, expect, it } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'

const db = new PGlite()
const editor = '00000000-0000-0000-0000-000000000001'
const outsider = '00000000-0000-0000-0000-000000000002'
async function asUser<T>(role: 'anon' | 'authenticated', user: string, action: () => Promise<T>) {
  await db.exec(`set role ${role}; set request.jwt.claim.sub = '${user}';`)
  try { return await action() } finally { await db.exec('reset role; reset request.jwt.claim.sub;') }
}
beforeAll(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
    create schema storage; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);
    alter table storage.objects enable row level security;
    grant usage on schema storage to anon,authenticated; grant select,insert on storage.objects to anon,authenticated;`)
  await db.exec(readFileSync(new URL('../supabase/migrations/202610220001_articles.sql', import.meta.url), 'utf8'))
  await db.exec(readFileSync(new URL('../supabase/migrations/202610220002_service_permissions.sql', import.meta.url), 'utf8'))
  await db.exec(readFileSync(new URL('../supabase/migrations/202611190001_infosfera.sql', import.meta.url), 'utf8'))
  await db.exec(readFileSync(new URL('../supabase/migrations/202611230001_bandi.sql', import.meta.url), 'utf8'))
  await db.exec(readFileSync(new URL('../supabase/migrations/202612010001_events_crm.sql', import.meta.url), 'utf8'))
  await db.exec(readFileSync(new URL('../supabase/migrations/202612030001_event_reports.sql', import.meta.url), 'utf8'))
  // The hosted Vault extension is represented by its storage API for the permission tests.
  await db.exec(`create schema vault;
    create table vault.secrets(id uuid default gen_random_uuid() primary key, name text unique, secret text);
    create view vault.decrypted_secrets as select id,name,secret as decrypted_secret from vault.secrets;
    create function vault.create_secret(text,text) returns uuid language sql as $$insert into vault.secrets(secret,name) values($1,$2) returning id$$;
    create function vault.update_secret(uuid,text) returns void language sql as $$update vault.secrets set secret=$2 where id=$1$$;`)
  for (const file of ['202612040001_translations.sql','202612040002_remove_router_key.sql']) {
    await db.exec(readFileSync(new URL('../supabase/migrations/' + file, import.meta.url), 'utf8'))
  }
  await db.query('insert into auth.users values ($1),($2)', [editor, outsider])
  await db.query('insert into cms_editors(user_id) values($1)', [editor])
  await db.exec("insert into categories(slug,name) values ('news','News');")
  for (const [slug, status, date, deleted] of [
    ['public', 'published', '2020-01-01Z', null], ['draft', 'draft', '2020-01-01Z', null],
    ['private', 'private', '2020-01-01Z', null], ['future', 'published', '2099-01-01Z', null],
    ['trashed', 'published', '2020-01-01Z', '2021-01-01Z'],
  ]) await db.query('insert into articles(slug,title,status,published_at,deleted_at,category_slugs) values($1,$1,$2,$3,$4,ARRAY[\'news\'])', [slug, status, date, deleted])
}, 30000)
afterAll(() => db.close())

describe('Database access and editorial integrity', () => {
  it('Infosfera originals and reader sessions are private even for editors', async () => {
    await db.exec("insert into infosfera_issues(id,storage_path,page_count,preview_pages,sha256,byte_size) values('12','12/original.pdf',100,7,'hash',1234)")
    await db.exec("insert into infosfera_leads(issue_id,first_name,email,privacy_consent) values('12','Test Reader','fixture@example.invalid',true)")
    await db.exec("insert into storage.objects(bucket_id,name) values('infosfera-private','12/original.pdf')")
    for(const role of ['anon','authenticated'] as const) {
      await expect(asUser(role,editor,()=>db.query('select * from infosfera_sessions'))).rejects.toThrow()
      await expect(asUser(role,editor,()=>db.query('select * from infosfera_issues'))).rejects.toThrow()
      expect((await asUser(role,editor,()=>db.query("select * from storage.objects where bucket_id='infosfera-private'"))).rows).toHaveLength(0)
      await expect(asUser(role,editor,()=>db.query("select infosfera_rate_limit('attack',1,60)"))).rejects.toThrow()
    }
    await expect(asUser('anon','',()=>db.query('select * from infosfera_leads'))).rejects.toThrow()
    expect((await asUser('authenticated',outsider,()=>db.query('select * from infosfera_leads'))).rows).toHaveLength(0)
    expect((await asUser('authenticated',editor,()=>db.query('select * from infosfera_leads'))).rows).toHaveLength(1)
    await expect(asUser('authenticated',editor,()=>db.exec("insert into infosfera_leads(issue_id,first_name,email,privacy_consent) values('12','Attack','attack@example.invalid',true)"))).rejects.toThrow()
    expect((await db.query("select public from storage.buckets where id='infosfera-private'" )).rows).toEqual([{public:false}])
  })
  it('Infosfera rate limiting is atomic, expires, and rejects excess requests',async()=>{
    await db.exec('set role service_role')
    try {
      for(const expected of [true,true,false]) expect((await db.query<{allowed:boolean}>("select infosfera_rate_limit('fixture',2,60) as allowed")).rows[0].allowed).toBe(expected)
      await db.exec("update infosfera_rate_limits set expires_at=now()-interval '1 second' where key='fixture'")
      expect((await db.query<{allowed:boolean}>("select infosfera_rate_limit('fixture',2,60) as allowed")).rows[0].allowed).toBe(true)
    } finally {await db.exec('reset role')}
  })
  it('trusted migration access works without automatic table grants', async () => {
    await db.exec('set role service_role')
    try {
      expect((await db.query('select slug from articles')).rows).toHaveLength(5)
      await db.query('insert into cms_editors(user_id) values($1)', [outsider])
      await db.query('delete from cms_editors where user_id=$1', [outsider])
    } finally { await db.exec('reset role') }
  })
  it('anonymous readers see only due, published, untrashed articles', async () => {
    const result = await asUser('anon', '', () => db.query('select slug from articles'))
    expect(result.rows).toEqual([{ slug: 'public' }])
  })
  it('signed-in non-editors gain no private read access', async () => {
    const result = await asUser('authenticated', outsider, () => db.query('select slug from articles'))
    expect(result.rows).toEqual([{ slug: 'public' }])
  })
  it('outsiders cannot promote themselves or create articles', async () => {
    await expect(asUser('authenticated', outsider, () => db.query('insert into cms_editors(user_id) values($1)', [outsider]))).rejects.toThrow()
    await expect(asUser('authenticated', outsider, () => db.exec("insert into articles(slug,title) values('attack','Attack')"))).rejects.toThrow()
    const result = await asUser('authenticated', outsider, () => db.query("update articles set title='Attack' where slug='public' returning id"))
    expect(result.rows).toHaveLength(0)
  })
  it('editors can read all states but cannot irreversibly delete articles', async () => {
    const result = await asUser('authenticated', editor, () => db.query('select slug from articles'))
    expect(result.rows).toHaveLength(5)
    await expect(asUser('authenticated', editor, () => db.exec("delete from articles where slug='draft'"))).rejects.toThrow()
  })
  it('edits preserve revisions and reject stale optimistic updates', async () => {
    const before = (await db.query<{ id: string; updated_at: string }>("select id,updated_at::text from articles where slug='public'")).rows[0]
    const updated = await asUser('authenticated', editor, () => db.query('update articles set title=$1 where id=$2 and updated_at=$3 returning id', ['Nuovo titolo', before.id, before.updated_at]))
    expect(updated.rows).toHaveLength(1)
    const stale = await asUser('authenticated', editor, () => db.query('update articles set title=$1 where id=$2 and updated_at=$3 returning id', ['Stale', before.id, before.updated_at]))
    expect(stale.rows).toHaveLength(0)
    const revision = await db.query<{ title: string; changed_by: string }>("select snapshot->>'title' as title,changed_by from article_revisions where article_id=$1", [before.id])
    expect(revision.rows).toEqual([{ title: 'public', changed_by: editor }])
  })
  it('supports exact historical timestamps and trash / restore', async () => {
    await asUser('authenticated', editor, () => db.exec("update articles set published_at='2017-10-20T14:23:51+02:00', deleted_at=now() where slug='public'"))
    expect((await asUser('anon', '', () => db.query('select slug from articles'))).rows).toHaveLength(0)
    await asUser('authenticated', editor, () => db.exec("update articles set deleted_at=null where slug='public'"))
    const result = await asUser('anon', '', () => db.query<{ epoch: string }>("select extract(epoch from published_at)::text as epoch from articles"))
    expect(Number(result.rows[0].epoch) * 1000).toBe(Date.parse('2017-10-20T14:23:51+02:00'))
  })
  it('rejects invalid categories and duplicate slugs', async () => {
    await expect(asUser('authenticated', editor, () => db.exec("insert into articles(slug,title,category_slugs) values('bad','Bad',ARRAY['missing'])"))).rejects.toThrow('Categoria non esistente')
    await expect(asUser('authenticated', editor, () => db.exec("insert into articles(slug,title) values('public','Duplicate')"))).rejects.toThrow()
  })
  it('restricts media uploads to editors and the designated bucket', async () => {
    await expect(asUser('anon', '', () => db.exec("insert into storage.objects(bucket_id,name) values('article-media','bad.jpg')"))).rejects.toThrow()
    await expect(asUser('authenticated', outsider, () => db.exec("insert into storage.objects(bucket_id,name) values('article-media','bad.jpg')"))).rejects.toThrow()
    await asUser('authenticated', editor, () => db.exec("insert into storage.objects(bucket_id,name) values('article-media','good.jpg')"))
    await expect(asUser('authenticated', editor, () => db.exec("insert into storage.objects(bucket_id,name) values('other','bad.jpg')"))).rejects.toThrow()
  })
  it('keeps old article addresses and hides aliases when the article becomes private', async () => {
    await asUser('authenticated', editor, () => db.exec("insert into articles(slug,title,status,published_at) values('old-address','Article','published','2020-01-01Z')"))
    await asUser('authenticated', editor, () => db.exec("update articles set slug='new-address' where slug='old-address'"))
    expect((await asUser('anon', '', () => db.query("select slug from article_aliases where slug='old-address'"))).rows).toHaveLength(1)
    await expect(asUser('authenticated', editor, () => db.exec("insert into articles(slug,title) values('old-address','Unrelated article')"))).rejects.toThrow('storico')
    await asUser('authenticated', editor, () => db.exec("update articles set status='private' where slug='new-address'"))
    expect((await asUser('anon', '', () => db.query("select slug from article_aliases where slug='old-address'"))).rows).toHaveLength(0)
  })
})

describe('catalogo e richieste consulenza', () => {
  const scheda = { titolo:'Bando di prova', ente:'Ente', livello:'Regionale', modalita:'sportello', abstract:['Sintesi'], ambiti:[], destinatari:['medie'] }
  it('riserva la scrittura agli editor e gestisce bozza, pubblicazione, conflitti, cestino, ripristino ed eliminazione', async () => {
    const insert = () => db.query('insert into bandi(id,scheda) values ($1,$2::jsonb)', ['prova-crud', JSON.stringify(scheda)])
    await expect(asUser('anon','',insert)).rejects.toThrow()
    await expect(asUser('authenticated',outsider,insert)).rejects.toThrow()
    await asUser('authenticated',editor,insert)
    const visible = () => asUser('anon','',() => db.query("select id from bandi where id='prova-crud'"))
    const change = (sql: string) => asUser('authenticated',editor,() => db.query(sql))
    expect((await visible()).rows).toHaveLength(0)
    await change("update bandi set published=true where id='prova-crud' and version=1")
    expect((await visible()).rows).toHaveLength(1)
    expect((await change("update bandi set published=false where id='prova-crud' and version=1 returning id")).rows).toHaveLength(0)
    expect((await change("delete from bandi where id='prova-crud' returning id")).rows).toHaveLength(0)
    await change("update bandi set deleted_at=now() where id='prova-crud'")
    expect((await visible()).rows).toHaveLength(0)
    await change("update bandi set deleted_at=null where id='prova-crud'")
    expect((await visible()).rows).toHaveLength(1)
    await change("update bandi set deleted_at=now() where id='prova-crud'")
    expect((await change("delete from bandi where id='prova-crud' returning id")).rows).toHaveLength(1)
  })
  it('rende i dati di contatto leggibili solo alla redazione', async () => {
    await db.exec("insert into bando_consulenze(id,bando_id,titolo,nome,email,messaggio) values(gen_random_uuid(),'bando','Titolo','Test','test@example.invalid','Una domanda')")
    await expect(asUser('anon','',() => db.query('select * from bando_consulenze'))).rejects.toThrow()
    expect((await asUser('authenticated',outsider,() => db.query('select * from bando_consulenze'))).rows).toHaveLength(0)
    expect((await asUser('authenticated',editor,() => db.query('select * from bando_consulenze'))).rows).toHaveLength(1)
  })
})

describe('Resoconti e concorrenza degli eventi', () => {
  it('protegge modifiche e cancellazioni anche quando le sessioni usano lo stesso account', async () => {
    const edit = (sql: string) => asUser('authenticated',editor,()=>db.query(sql))
    const id = 'test-resoconto'
    await db.query("insert into calendar_events(id,title,date) values($1,'Laboratorio','2020-06')",[id])
    const photo = JSON.stringify([{url:'/assets/foto.jpg',caption:'Il gruppo'}])
    await edit(`update calendar_events set report='Prima versione', photos='${photo}' where id='${id}' and version=1`)
    expect((await edit(`update calendar_events set report='Obsoleta' where id='${id}' and version=1 returning id`)).rows).toHaveLength(0)
    expect((await edit(`delete from calendar_events where id='${id}' and version=1 returning id`)).rows).toHaveLength(0)
    expect((await asUser('anon','',()=>db.query('select report from calendar_events where id=$1',[id]))).rows).toHaveLength(0)
    await edit(`update calendar_events set published=true where id='${id}' and version=2`)
    expect((await asUser('anon','',()=>db.query('select report,photos from calendar_events where id=$1',[id]))).rows).toEqual([{report:'Prima versione',photos:JSON.parse(photo)}])
    await expect(edit(`update calendar_events set photos='[{"url":"non valido","caption":""}]' where id='${id}'`)).rejects.toThrow()
    expect((await edit(`delete from calendar_events where id='${id}' and version=3 returning id`)).rows).toHaveLength(1)
  })
})

describe('English editorial data and server-only AI configuration', () => {
  it('indexes English copy while preserving editorial visibility', async () => {
    await asUser('authenticated', editor, () => db.exec(`update articles set en='{"title":"Funding opportunities"}' where slug in ('public','draft')`))
    const { rows } = await asUser('anon','', () => db.query("select slug from articles where search_document_en @@ websearch_to_tsquery('english','opportunity')"))
    expect(rows).toEqual([{slug:'public'}])
  })
  it('limits Vault key read, rotation and removal to the server role', async () => {
    for (const role of ['anon','authenticated'] as const) {
      for (const sql of ['select campania_openrouter_key()', "select campania_set_openrouter_key(repeat('x',30))", 'select campania_remove_openrouter_key()']) {
        await expect(asUser(role,editor,() => db.exec(sql))).rejects.toThrow('permission denied')
      }
    }
    await db.exec('set role service_role')
    try {
      for (const key of ['a','b']) {
        await db.query('select campania_set_openrouter_key($1)',[key.repeat(35)])
        expect((await db.query('select campania_openrouter_key() as key')).rows).toEqual([{key:key.repeat(35)}])
      }
      await db.exec('select campania_remove_openrouter_key()')
      expect((await db.query('select campania_openrouter_key() as key')).rows).toEqual([{key:null}])
    } finally { await db.exec('reset role') }
  })
})
