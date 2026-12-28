# Audit der bisherigen Website

Geprüft wurde der Stand `89c377b` dieses Repositorys am 28.12.2026: Quellcode gelesen, gebaut, mit Testdaten im Browser geöffnet und gemessen. Die Live-Seite war aus der Arbeitsumgebung nicht erreichbar; Aussagen zu Hosting-Einstellungen, echten Fahrzeugdaten und Suchmaschinen-Index fehlen deshalb.

## Was die Seite war

Vite-5-/React-18-Anwendung, die komplett im Browser gerendert wurde. Daten aus Supabase, Hosting bei Vercel, Verwaltung unter `/admin`, Import aus mobile.de über eine Supabase-Funktion.

## Befunde

| Prio | Befund | Folge | Stand |
|---|---|---|---|
| P0 | Das Kontaktformular wartete 1,5 Sekunden, meldete „erfolgreich gesendet“ und verschickte nichts | Anfragen gingen verloren | behoben, getestet |
| P0 | Server lieferte eine leere Hülle ohne Fahrzeugdaten | Suchmaschinen ohne JavaScript, KI-Crawler und Linkvorschauen sahen kein Auto | behoben, getestet |
| P0 | Jede Unterseite hatte Titel und Canonical der Startseite | Fahrzeugseiten erklärten sich selbst zur Kopie | behoben, getestet |
| P0 | Unbelegte Aussagen: 12 Monate Garantie, TÜV-geprüft, 500+ Kunden, 150+ Fahrzeuge, vier feste 5-Sterne-Stimmen, „Unfallfrei“ als Voreinstellung | Irreführung, Abmahnrisiko | entfernt |
| P0 | Google Fonts, Google-Maps-Rahmen und Stockfoto ohne Einwilligung geladen | Datenschutz | entfernt, getestet |
| P1 | Startseitensuche übergab `?q=`, die Fahrzeugseite las den Wert nicht | Suche ohne Wirkung | behoben, getestet |
| P1 | Filter für Kraftstoff und Getriebe lasen Felder, die es nicht gibt | Filter ohne Wirkung | behoben, getestet |
| P1 | Merkliste nutzte zwei verschiedene Speicherschlüssel | Gemerkte Autos verschwanden | behoben, alte Einträge werden übernommen |
| P1 | Erstzulassung immer als `01/Jahr`, jede HU-Angabe als „HU Neu“ | Falsche Fahrzeugdaten | behoben: nur Vorhandenes wird gezeigt |
| P1 | mobile.de-Import setzte unbekannten Kraftstoff auf „Benzin“, fehlendes Getriebe auf „Halbautomatik“ | Falsche Fahrzeugdaten | behoben: Feld bleibt leer |
| P1 | Neue Fahrzeuge galten im Formular als „Unfallfahrzeug“, weil der Text „Nein“ als angehakt zählte | Falsche Fahrzeugdaten | behoben |
| P1 | Verwaltung ohne Prüfung der Anmeldung; Daten nur durch Datenbankregeln geschützt | Oberfläche für Fremde sichtbar | behoben, getestet |
| P1 | Tabelle `inquiries` wird benutzt, steht aber in keiner Migration | Anfragenliste eventuell immer leer | Migration liegt bereit |
| P1 | Sitemap ohne Fahrzeuge | Schlechte Auffindbarkeit | behoben, getestet |
| P2 | 800 ms künstlicher Ladebildschirm, 803 KB JavaScript, LCP 6,7–8,5 s | Absprünge auf dem Handy | behoben, gemessen |
| P2 | Suchknopf ragte bei 390 px aus dem Bild | Bedienung | behoben, getestet bis 320 px |
| P2 | Preise im US-Format | Lesbarkeit | behoben |
| P2 | `tsc` mit über 40 Fehlern, ESLint 79 Fehler, `npm audit` 22 Schwachstellen (2 kritisch, 6 hoch) | Wartung, Sicherheit | behoben: 0 Typfehler, 0 Schwachstellen |
| P2 | AGB: „gesetzliche Gewährleistungsfrist von 12 Monaten“; Link auf die 2025 abgeschaltete EU-Plattform | Rechtlich falsch | entfernt, Texte brauchen anwaltliche Prüfung |
| P2 | Alte Migrationen enthalten `DROP TABLE` und Beispielfahrzeuge | Gefahr beim erneuten Einspielen | unverändert, Warnung im README |

## Bilder

![Startseite](bilder/startseite-desktop.webp)

![Fahrzeuge](bilder/fahrzeuge-desktop.webp)

![Fahrzeugseite](bilder/fahrzeugseite-desktop.webp)

Handy: [Startseite](bilder/startseite-handy.webp), [Fahrzeuge](bilder/fahrzeuge-handy.webp), [Fahrzeugseite](bilder/fahrzeugseite-handy.webp)

## Messwerte vorher

Lighthouse 13.9.1, mobil, lokal, Testdaten: siehe [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md).
