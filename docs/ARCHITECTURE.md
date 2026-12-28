# Architektur

```
mobile.de ──stündlich, Funktion bestand-abgleich──────▶ Supabase (Postgres, Dateien, Anmeldung)
          ──Import von Hand──▶ Verwaltung (/admin) ──▶      │
                                      │ nach dem Speichern: Zwischenspeicher leeren
                                      ▼
                              lib/stock.ts + lib/vehicle.ts   (eine Quelle, feste Spaltenliste)
        ┌───────────────┬─────────────┼──────────────┬───────────────────┐
      HTML          Markdown       JSON-LD        JSON-API      Suche für Agenten
```

| Ort | Aufgabe |
|---|---|
| `app/(site)` | öffentliche Seiten, eigenes CSS |
| `app/(admin)` | Verwaltung mit Tailwind, eigenes Grundlayout, damit sich beides nicht beeinflusst |
| `lib/business.ts` | Adresse, Telefon, Zeiten: **einzige** Stelle |
| `lib/content.ts`, `lib/legal.ts` | Fragen, Leistungen, Rechtstexte |
| `lib/vehicle.ts` | macht aus einer Datenbankzeile das öffentliche Fahrzeug; fehlende Werte bleiben leer |
| `lib/search.ts` | Filter und Freitext für Website, API und Agenten |
| `proxy.ts` | entscheidet zwischen HTML und Markdown |
| `app/api/anfrage` | nimmt Anfragen an |

## Entscheidungen

- **Neubau der Oberfläche statt Reparatur:** Der wichtigste Mangel, fehlendes HTML vom Server, steckte im Grundgerüst. Datenbank, Verwaltung, Bilder und mobile.de-Anbindung blieben erhalten.
- **Bestand höchstens fünf Minuten alt**, nach dem Speichern sofort aktuell.
- **Datenbankausfall:** Die letzte gute Fassung bleibt sichtbar. Ist gar nichts zwischengespeichert, erscheint ein ehrlicher Hinweis mit Telefonnummer. Fahrzeugseiten melden dann einen Serverfehler und nie „gelöscht“. Beides getestet.
- **Feste Spaltenliste:** Kommt später ein Einkaufspreis in die Tabelle, wird er nicht veröffentlicht.
- **Anfragen schreibt nur der Server.** Auf Vercel über die Supabase-Funktion `website`, ohne kopierten Schlüssel. Bei einem Fehler zeigt das Formular WhatsApp und Telefon, nie einen falschen Erfolg.
- **mobile.de:** Die Datenbank startet stündlich `bestand-abgleich` (Regeln oben in `abgleich.ts`). Offline geht ein Auto nur, wenn es in der Liste fehlt und mobile.de das Inserat als gelöscht meldet. Bei Fehlern oder leerer Liste ändert sich nichts. Von Hand angelegte und von Hand verkaufte Autos bleiben unberührt, Preisänderungen werden nicht übernommen. Jeder Lauf steht in `abgleich_protokoll`. Fremde Inserate werden nicht ausgelesen.
- **Erweiterbar:** API und OpenAPI-Beschreibung erlauben später CRM, weitere Portale oder einen MCP-Server, ohne die Website umzubauen.

## Umgebungsvariablen

| Name | Pflicht | Zweck |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | vorhanden | öffentlicher Datenzugriff, neuer Schlüssel `sb_publishable_…` |
| `SUPABASE_SERVICE_ROLE_KEY` | nein | nur außerhalb von Vercel nötig; auf Vercel ersetzt ihn die Funktion `website` |
| `NEXT_PUBLIC_SITE_URL` | nein | Standard `https://www.autosmaya.de` |
| `RESEND_API_KEY`, `LEAD_EMAIL_FROM`, `LEAD_EMAIL_TO` | nein | E-Mail bei neuer Anfrage |
