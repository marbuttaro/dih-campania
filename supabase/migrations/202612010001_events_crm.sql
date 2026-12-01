begin;

create table public.calendar_events (
  id text primary key default gen_random_uuid()::text,
  title text not null check (length(trim(title)) between 1 and 350),
  description text not null default '' check (length(description) <= 5000),
  date text not null check (date ~ '^[0-9]{4}-(0[1-9]|1[0-2])(-[0-9]{2})?$'
    and (length(date) = 7 or to_char(date::date,'YYYY-MM-DD') = date)),
  time text not null default '' check (time = '' or time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  location text not null default '',
  image text not null default '/assets/events_bg.jpg' check (image ~ '^(/assets/|https://)'),
  registration_url text not null default '' check (registration_url = '' or registration_url ~ '^https://(www\.)?eventbrite\.(com|it|co\.uk|de|fr|es|ie)/e/[^?#[:space:]]*[0-9]+/?(\?[^[:space:]]*)?$'),
  published boolean not null default false,
  version integer not null default 1,
  updated_at timestamptz not null default now()
);
create trigger calendar_event_version before update on public.calendar_events
for each row execute function public.bando_before_update();
alter table public.calendar_events enable row level security;
revoke all on public.calendar_events from public, anon, authenticated;
grant select on public.calendar_events to anon, authenticated;
grant insert (title,description,date,time,location,image,registration_url,published),
  update (title,description,date,time,location,image,registration_url,published), delete on public.calendar_events to authenticated;
grant all on public.calendar_events to service_role;
create policy event_public on public.calendar_events for select using (published);
create policy event_editors on public.calendar_events for all to authenticated
  using ((select public.is_cms_editor())) with check ((select public.is_cms_editor()));

-- Seed the four appointments that were already visible on the public calendar.
insert into public.calendar_events (id,title,description,date,time,location,image,published) values
  ('campania-digital-summit-2026','Campania Digital Summit 2026','Organizzato da TIG – The Innovation Group.','2026-10-21','','Stazione Marittima – Centro Congressi','/assets/eventi/campania-digital-summit.webp',true),
  ('sandboxing-innovation','Presentazione del volume “Sandboxing Innovation”','Sandbox regolatorie per AI e cybersecurity e servizi dell’EDIH PRIDE-CETMA. Con l’Università Parthenope.','2026-11-06','15:30','Palazzo Pacanowski','/assets/events_2.jpg',true),
  ('talk-infosfera-napoli','Talk Infosfera','«Intelligenza Artificiale tra opportunità e cambiamenti».','2026-11-11','11:00','Città della Scienza','/assets/events_bg.jpg',true),
  ('talk-infosfera-roma','Talk Infosfera','«Intelligenza Artificiale: rischi, responsabilità e nuovi divide nell’era dell’Intelligenza Artificiale».','2026-11','','Roma','/assets/events_bg.jpg',true);

create table public.crm_requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contatto','servizio','partner','soluzione','infosfera')),
  source text not null,
  firstname text not null,
  lastname text not null default '',
  email text not null,
  phone text not null default '',
  message text not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  retry_after timestamptz not null default now()
);
alter table public.crm_requests enable row level security;
revoke all on public.crm_requests from public, anon, authenticated;
grant all on public.crm_requests to service_role;
grant select on public.crm_requests to authenticated;
create policy requests_editor on public.crm_requests for select to authenticated using ((select public.is_cms_editor()));
create index crm_pending on public.crm_requests(retry_after) where sent_at is null;

-- The lead and its CRM delivery are recorded in the same transaction, once per reader/issue.
create function public.queue_infosfera_request() returns trigger language plpgsql set search_path = '' as $$
begin
  insert into public.crm_requests(id,kind,source,firstname,email,message)
  values(new.id,'infosfera','/infosfera',new.first_name,new.email,
    'Accesso a Infosfera, numero ' || new.issue_id || '. Informativa accettata, versione ' || new.privacy_version);
  return new;
end;
$$;
create trigger infosfera_crm after insert on public.infosfera_leads
for each row execute function public.queue_infosfera_request();

create function public.claim_crm_requests(p_id uuid, p_kinds text[], p_limit integer)
returns setof public.crm_requests language sql set search_path = '' as $$
  update public.crm_requests r set retry_after = now() + interval '10 minutes'
  where r.id in (select id from public.crm_requests
    where sent_at is null and retry_after <= now() and kind = any(p_kinds) and (p_id is null or id = p_id)
    order by retry_after limit least(p_limit, 20) for update skip locked)
  returning r.*;
$$;
revoke all on function public.claim_crm_requests(uuid,text[],integer) from public, anon, authenticated;
grant execute on function public.claim_crm_requests(uuid,text[],integer) to service_role;
notify pgrst, 'reload schema';
commit;
