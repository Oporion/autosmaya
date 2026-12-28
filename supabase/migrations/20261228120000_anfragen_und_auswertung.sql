-- Anfragen, Ankauffotos und anonyme Ereigniszählung.
-- Rein ergänzend und mehrfach ausführbar: löscht und ändert keine vorhandenen Daten.

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text, email text, phone text, subject text, message text, car_interest text,
  status text not null default 'new'
);
alter table public.inquiries add column if not exists kind text;
alter table public.inquiries add column if not exists car_id uuid;
alter table public.inquiries add column if not exists source text;
alter table public.inquiries add column if not exists photos text[] not null default '{}';
-- Ergebnis für die Erfolgsmessung: qualifiziert | termin | verkauft | angekauft | verloren
alter table public.inquiries add column if not exists outcome text;
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);

alter table public.inquiries enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'inquiries' and policyname = 'Verwaltung liest Anfragen') then
    create policy "Verwaltung liest Anfragen" on public.inquiries for select to authenticated using (true);
    create policy "Verwaltung ändert Anfragen" on public.inquiries for update to authenticated using (true) with check (true);
    create policy "Verwaltung löscht Anfragen" on public.inquiries for delete to authenticated using (true);
  end if;
end $$;
-- Kein INSERT für anon: Anfragen schreibt nur der Server mit Dienstschlüssel.
-- Supabase gibt neue Tabellen seit Oktober 2026 nicht mehr von selbst frei, deshalb ausdrücklich:
revoke all on public.inquiries from anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;
grant all on public.inquiries to service_role;

create table if not exists public.event_counts (
  day date not null default (now() at time zone 'Europe/Berlin')::date,
  name text not null, car text not null default '', source text not null default 'Direkt',
  n integer not null default 0,
  primary key (day, name, car, source)
);
alter table public.event_counts enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'event_counts' and policyname = 'Verwaltung liest Zähler') then
    create policy "Verwaltung liest Zähler" on public.event_counts for select to authenticated using (true);
  end if;
end $$;

revoke all on public.event_counts from anon, authenticated;
grant select on public.event_counts to authenticated;
grant all on public.event_counts to service_role;

create or replace function public.track_event(p_name text, p_car text, p_source text) returns void
language sql security invoker set search_path = '' as $$
  insert into public.event_counts as c (name, car, source, n)
  values (left(p_name, 40), left(coalesce(p_car, ''), 8), left(coalesce(p_source, 'Direkt'), 40), 1)
  on conflict (day, name, car, source) do update set n = c.n + 1;
$$;
revoke all on function public.track_event(text, text, text) from public, anon, authenticated;
grant execute on function public.track_event(text, text, text) to service_role;

-- Privater Speicher für Fotos aus dem Ankaufformular (nur JPEG, höchstens 5 MB je Bild).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ankauf-fotos', 'ankauf-fotos', false, 5242880, array['image/jpeg'])
on conflict (id) do nothing;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'Verwaltung liest Ankauffotos') then
    create policy "Verwaltung liest Ankauffotos" on storage.objects for select to authenticated using (bucket_id = 'ankauf-fotos');
    create policy "Verwaltung löscht Ankauffotos" on storage.objects for delete to authenticated using (bucket_id = 'ankauf-fotos');
  end if;
end $$;
