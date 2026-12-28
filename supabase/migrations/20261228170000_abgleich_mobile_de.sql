-- Stündlicher Abgleich mit mobile.de (Funktion „bestand-abgleich“). Ändert keine vorhandenen Fahrzeugdaten, mehrfach ausführbar.
-- Ausschalten: select cron.unschedule('bestand-abgleich');
create extension if not exists pg_cron;
create extension if not exists pg_net;

alter table public.cars add column if not exists mobile_ad_id text, add column if not exists mobile_offline_at timestamptz;
create unique index if not exists cars_mobile_ad_id on public.cars (mobile_ad_id);
comment on column public.cars.mobile_ad_id is 'Inseratsnummer bei mobile.de. Leer: von Hand angelegt, der Abgleich fasst das Fahrzeug nicht an.';
comment on column public.cars.mobile_offline_at is 'Wann der Abgleich das Fahrzeug offline genommen hat.';

-- „Daten vom …“ auf der Website soll nur springen, wenn sich Angaben ändern, nicht beim Sichern der Fotos.
create or replace trigger update_cars_updated_at before update on public.cars for each row
  when ((to_jsonb(old) - '{images,mobile_ad_id,mobile_offline_at,updated_at}'::text[]) is distinct from (to_jsonb(new) - '{images,mobile_ad_id,mobile_offline_at,updated_at}'::text[]))
  execute function public.update_updated_at_column();

create table if not exists public.abgleich_protokoll (id bigint generated always as identity primary key, am timestamptz not null default now(), ok boolean not null, ergebnis jsonb not null);
alter table public.abgleich_protokoll enable row level security;
revoke all on public.abgleich_protokoll from anon, authenticated; grant select on public.abgleich_protokoll to authenticated; grant select, insert, delete on public.abgleich_protokoll to service_role;
drop policy if exists "Verwaltung liest Abgleich" on public.abgleich_protokoll;
create policy "Verwaltung liest Abgleich" on public.abgleich_protokoll for select to authenticated using ((select public.ist_verwaltung()));

-- Der Schlüssel entsteht hier zufällig und verlässt den Tresor nur für den eigenen Aufruf.
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'bestand-abgleich') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'bestand-abgleich', 'Ausweis des stündlichen Abgleichs');
  end if;
end $$;
create or replace function public.abgleich_erlaubt(schluessel text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'bestand-abgleich' and decrypted_secret = schluessel);
$$;
revoke all on function public.abgleich_erlaubt(text) from public, anon, authenticated; grant execute on function public.abgleich_erlaubt(text) to service_role;

create or replace function public.abgleich_starten(probe boolean default false) returns bigint language sql security definer set search_path = '' as $$
  select net.http_post(url := 'https://opckrecgtbmcdhphywjr.supabase.co/functions/v1/bestand-abgleich', body := jsonb_build_object('probe', probe), timeout_milliseconds := 140000,
    headers := jsonb_build_object('content-type', 'application/json', 'x-abgleich', (select decrypted_secret from vault.decrypted_secrets where name = 'bestand-abgleich')));
$$;
revoke all on function public.abgleich_starten(boolean) from public, anon, authenticated;

-- Stündlich um :07. Protokolle bleiben 60 Tage.
select cron.schedule('bestand-abgleich', '7 * * * *', 'select public.abgleich_starten()');
select cron.schedule('bestand-abgleich-protokoll', '37 3 * * *', $$delete from public.abgleich_protokoll where am < now() - interval '60 days'$$);
