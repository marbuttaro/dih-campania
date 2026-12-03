begin;

create function public.valid_event_photos(photos jsonb) returns boolean
language sql immutable strict set search_path = '' as $$
  select case when jsonb_typeof(photos) = 'array' then not exists (
    select 1 from jsonb_array_elements(photos) as photo
    where jsonb_typeof(photo->'url') is distinct from 'string'
      or (photo->>'url') !~ '^(https://[^/[:space:]]+/|/assets/)[^[:space:]]+$'
      or jsonb_typeof(photo->'caption') is distinct from 'string'
  ) else false end;
$$;

alter table public.calendar_events
  add column report text not null default '',
  add column photos jsonb not null default '[]'::jsonb check (public.valid_event_photos(photos));
grant insert (report, photos), update (report, photos) on public.calendar_events to authenticated;

notify pgrst, 'reload schema';
commit;
