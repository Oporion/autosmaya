# Autosmaya

Website und Verwaltung des Autohandels Autosmaya in Dortmund. Next.js, Supabase, Vercel.

## Für den Betrieb

**Bestand:** Inserate von mobile.de kommen stündlich von selbst. Beendete Inserate gehen offline und bleiben in der Galerie.

**Fahrzeug von Hand einstellen:** `/admin` öffnen, anmelden, Fahrzeug anlegen oder aus mobile.de übernehmen, speichern. Die Website ist sofort aktuell.

Wichtig für Anfragen: mindestens 15 Fotos, Erstzulassung, Kilometer, Kraftstoff, Getriebe, Leistung, HU, Vorbesitzer, Umsatzsteuer, bekannte Mängel. Was leer bleibt, zeigt die Website nicht an. Nach einem mobile.de-Import alle Felder kurz prüfen.

**Verkauft:** Status auf „Verkauft“ setzen, nicht löschen. Die Seite zeigt dann ähnliche Autos.

**Anfragen:** Reiter „Anfragen“. Direkt anrufen, WhatsApp oder E-Mail schreiben und danach das Ergebnis eintragen. Nur so zeigt die Auswertung, was Kunden bringt.

**Telefon, Zeiten, Adresse ändern:** nur in `lib/business.ts`. Fragen und Leistungen: `lib/content.ts`. Rechtstexte: `lib/legal.ts`.

## Entwicklung

Node.js 22.

```bash
npm install
```

Testdaten starten, Anmeldung mit beliebiger E-Mail und dem Passwort `test-passwort`:

```bash
npm run mock
```

In einem zweiten Terminal:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=test SUPABASE_SERVICE_ROLE_KEY=test-service npm run dev
```

Ohne diese Angaben greift `npm run dev` über `.env` auf die **echte** Datenbank zu.

Tests: [docs/TEST_REPORT.md](docs/TEST_REPORT.md). Aufbau und Umgebungsvariablen: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Datenbank

Eingespielt am 28.12.2026: `20261228120000_anfragen_und_auswertung.sql`, `20261228130000_nur_freigegebene_konten.sql` und die Funktion `website`.

**Schreibzugriff ohne Secret key:** Der Server weist sich mit dem kurzlebigen Vercel-Token bei `supabase/functions/website` aus. Die Funktion nimmt nur dieses Vercel-Projekt an und erlaubt nur Anfragen, Zähler und Upload-Adressen für Ankauffotos. Wird das Projekt in ein anderes Team verschoben, müssen Team und Projekt-ID dort angepasst werden.

**Konto für die Verwaltung:** in Supabase unter Authentication → Users anlegen, dann im SQL-Editor freigeben:

```sql
update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}' where email = '…';
```

**Nicht `supabase db push` verwenden.** Ältere Migrationen löschen Tabellen und legen Beispielfahrzeuge an. Die mobile.de-Funktion ebenfalls nicht aus diesem Repository bereitstellen, siehe `supabase/functions/mobile-de-sync/ACHTUNG.md`.

## Vor dem Livegang

[docs/OFFENE_PUNKTE.md](docs/OFFENE_PUNKTE.md), Ablauf und Rückweg in [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md).

## Dokumentation

| Thema | Dateien in `docs/` |
|---|---|
| Ausgangslage | AUDIT, RESEARCH, COMPETITOR_ANALYSIS, GITHUB_RESEARCH |
| Gestaltung | DESIGN_CONCEPTS, DESIGN_SYSTEM, DESIGN_REFERENCES |
| Technik | ARCHITECTURE, LIBRARY_EVALUATION, OPEN_SOURCE_LICENSES, SECURITY_REPORT |
| Ergebnisse | PERFORMANCE_REPORT, TEST_REPORT, AGENT_READINESS_REPORT, CHANGELOG |
| Sichtbarkeit | SEO_STRATEGY, GEO_AEO_STRATEGY, AI_* und AGENT_READY_ARCHITECTURE |
| Geschäft | CONVERSION_STRATEGY, MARKETING_STRATEGY, REVENUE_ENGINEERING, BUSINESS_CASE, COSTS, GROWTH_30_60_90, IMPLEMENTATION_PLAN |
