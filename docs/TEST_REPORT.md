# Tests

Stand 28.12.2026, automatische Tests gegen eine lokale Attrappe von Supabase mit Testdaten. Zusätzlich wurde die neue Fassung lokal mit dem echten Fahrzeugbestand gebaut und angesehen, rein lesend. Auf der Vercel-Vorschau liefen danach zwei markierte Testanfragen (eine mit Foto) gegen die echte Datenbank; die Einträge sind wieder gelöscht.

| Prüfung | Ergebnis |
|---|---|
| Unit-Tests | 32 bestanden |
| Browser-Tests, Desktop und Handy | 63 bestanden, 9 übersprungen (gelten nur für das andere Gerät), 0 Fehler |
| Barrierefreiheit mit axe, 14 Seiten, zwei Größen | 0 Verstöße |
| TypeScript | 0 Fehler |
| `npm audit` | 0 Schwachstellen |
| Migration auf Postgres 16, zweimal hintereinander | erfolgreich, alte Daten unverändert |
| Datenbankausfall im Betrieb und beim Start | wie vorgesehen |

**Abgedeckt:** Suche, Filter, Sortierung, Fahrzeugseite, Galerie mit Tastatur, Probefahrtanfrage, Ankauf mit Foto, Fehlerfall beim Speichern, Merkliste und Übernahme alter Einträge, Teilen, Menü, Bedienung ohne JavaScript, alte Adressen, Sitemap, robots.txt, Markdown, API, Suchendpunkt, keine fremden Server, keine Cookies, Anmeldung und Bearbeitung in der Verwaltung, kein Überlauf ab 320 Pixeln.

## Nicht geprüft

- Speichern in der echten Datenbank (die Tabelle fehlt dort noch)
- echte Fahrzeugfotos: Der Bildserver von mobile.de war gesperrt
- der echte mobile.de-Abgleich
- Betrieb auf Vercel, dortiger Zwischenspeicher
- Versand der E-Mail-Meldung
- WebMCP in einem Browser, der es unterstützt
- echte Geräte, Safari, Firefox, Vorleseprogramme

## Selbst ausführen

```bash
npm test
```

```bash
npm run build && npm run test:e2e
```
