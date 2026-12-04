begin;
alter table public.articles add column en jsonb check (jsonb_typeof(en) = 'object');
alter table public.bandi add column en jsonb check (jsonb_typeof(en) = 'object');
alter table public.calendar_events add column en jsonb check (jsonb_typeof(en) = 'object');
grant insert(en), update(en) on public.bandi, public.calendar_events to authenticated;
alter table public.articles add column search_document_en tsvector generated always as (
  setweight(to_tsvector('english',coalesce(en->>'title','')), 'A') ||
  setweight(to_tsvector('english',coalesce(en->>'excerpt','')), 'B') ||
  setweight(to_tsvector('english',regexp_replace(coalesce(en->>'content_html',''),'<[^>]*>',' ','g')), 'C')
) stored;
create index articles_search_en_idx on public.articles using gin(search_document_en);

-- Only the server can call these fixed-name wrappers. The provider key stays in Vault.
create function public.campania_openrouter_key() returns text language sql stable security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name='campaniadih_openrouter';
$$;
create function public.campania_set_openrouter_key(p_key text) returns void language plpgsql security definer set search_path = '' as $$
declare secret_id uuid;
begin
  if p_key is null or length(p_key) not between 20 and 512 then raise exception 'Invalid key'; end if;
  perform pg_advisory_xact_lock(73410094);
  select id into secret_id from vault.secrets where name='campaniadih_openrouter';
  if secret_id is null then perform vault.create_secret(p_key,'campaniadih_openrouter');
  else perform vault.update_secret(secret_id,p_key); end if;
end;
$$;
revoke all on function public.campania_openrouter_key(), public.campania_set_openrouter_key(text) from public, anon, authenticated;
grant execute on function public.campania_openrouter_key(), public.campania_set_openrouter_key(text) to service_role;
notify pgrst,'reload schema';
commit;
