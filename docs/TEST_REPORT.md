# Tests

Stand 28.12.2026, automatische Tests gegen eine lokale Attrappe von Supabase mit Testdaten. Zusätzlich wurde die neue Fassung lokal mit dem echten Fahrzeugbestand gebaut und angesehen, rein lesend. Auf der Vercel-Vorschau liefen danach zwei markierte Testanfragen (eine mit Foto) gegen die echte Datenbank; die Einträge sind wieder gelöscht.

| Prüfung | Ergebnis |
|---|---|
| Unit-Tests | 40 bestanden |
| Browser-Tests, Desktop und Handy | 95 bestanden, 9 übersprungen (gelten nur für das andere Gerät), 0 Fehler |
| Barrierefreiheit mit axe, alle Seiten, Tag und Nacht, zwei Größen | 0 Verstöße |
| TypeScript | 0 Fehler |
| `npm audit` | 0 Schwachstellen |
| Migration auf Postgres 16, zweimal hintereinander | erfolgreich, alte Daten unverändert |
| mobile.de-Abgleich im echten Betrieb: Probelauf, erster Lauf, Wiederholung ohne Doppelte | erfolgreich |
| Datenbankausfall im Betrieb und beim Start | wie vorgesehen |

**Abgedeckt:** Suche, Filter, Sortierung, Fahrzeugseite, Galerie mit Tastatur, Probefahrtanfrage, Ankauf mit Foto, Fehlerfall beim Speichern, Merkliste und Übernahme alter Einträge, Teilen, Menü, Bedienung ohne JavaScript, alte Adressen, Sitemap, robots.txt, Markdown, API, Suchendpunkt, keine fremden Server, keine Cookies, Anmeldung und Bearbeitung in der Verwaltung, kein Überlauf ab 320 Pixeln.

## Nicht geprüft

- Abgleich: ein Inserat, das nach dem Import bei mobile.de endet, bisher nur mit nachgestellten Antworten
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
