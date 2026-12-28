-- Verwaltung nur für ausdrücklich freigegebene Konten (app_metadata.role = 'admin').
-- Bisher genügte irgendeine Anmeldung. Verschärft bestehende Regeln, ändert keine Daten, mehrfach ausführbar.
-- Freigeben: update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}' where email = '…';

create or replace function public.ist_verwaltung() returns boolean
language sql stable security invoker set search_path = '' as $$
  select coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

alter policy "Only authenticated users can insert cars" on public.cars with check ((select public.ist_verwaltung()));
alter policy "Only authenticated users can update cars" on public.cars using ((select public.ist_verwaltung())) with check ((select public.ist_verwaltung()));
alter policy "Only authenticated users can delete cars" on public.cars using ((select public.ist_verwaltung()));

alter policy "Allow authenticated users full access" on public.gallery to authenticated using ((select public.ist_verwaltung())) with check ((select public.ist_verwaltung()));

alter policy "Only authenticated users can read subscribers" on public.newsletter_subscribers using ((select public.ist_verwaltung()));
alter policy "Only authenticated users can update subscribers" on public.newsletter_subscribers using ((select public.ist_verwaltung())) with check ((select public.ist_verwaltung()));

alter policy "Verwaltung liest Anfragen" on public.inquiries using ((select public.ist_verwaltung()));
alter policy "Verwaltung ändert Anfragen" on public.inquiries using ((select public.ist_verwaltung())) with check ((select public.ist_verwaltung()));
alter policy "Verwaltung löscht Anfragen" on public.inquiries using ((select public.ist_verwaltung()));
alter policy "Verwaltung liest Zähler" on public.event_counts using ((select public.ist_verwaltung()));

alter policy "Authenticated users can upload car images" on storage.objects with check (bucket_id in ('car-images', 'images') and (select public.ist_verwaltung()));
alter policy "Authenticated users can update car images" on storage.objects using (bucket_id in ('car-images', 'images') and (select public.ist_verwaltung())) with check (bucket_id in ('car-images', 'images') and (select public.ist_verwaltung()));
alter policy "Authenticated users can delete car images" on storage.objects using (bucket_id in ('car-images', 'images') and (select public.ist_verwaltung()));
alter policy "Verwaltung liest Ankauffotos" on storage.objects using (bucket_id = 'ankauf-fotos' and (select public.ist_verwaltung()));
alter policy "Verwaltung löscht Ankauffotos" on storage.objects using (bucket_id = 'ankauf-fotos' and (select public.ist_verwaltung()));
alter policy "Authenticated users can create buckets" on storage.buckets with check ((select public.ist_verwaltung()));
alter policy "Authenticated users can update buckets" on storage.buckets using ((select public.ist_verwaltung())) with check ((select public.ist_verwaltung()));
