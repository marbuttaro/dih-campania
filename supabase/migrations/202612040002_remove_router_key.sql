begin;
create function public.campania_remove_openrouter_key() returns void language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(73410094);
  delete from vault.secrets where name='campaniadih_openrouter';
end;
$$;
revoke all on function public.campania_remove_openrouter_key() from public, anon, authenticated;
grant execute on function public.campania_remove_openrouter_key() to service_role;
notify pgrst,'reload schema';
commit;
