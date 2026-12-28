# Änderungen

## 28.12.2026: Abgleich mit dem echten Bestand

Hauptadresse auf www umgestellt, Marken und Rohwerte aus dem Import lesbar gemacht, doppelte Ausstattung aus Beschreibungen entfernt, lange Listen eingeklappt, fehlende Fotos ohne kaputtes Symbol.

## 28.12.2026: Neue Website

**Neu:** Fahrzeugseiten mit eigener Adresse, Freitextsuche und Filter in der URL, Vergleich, Probefahrt- und Ankaufanfrage mit Fotos, Suchauftrag, Markdown, API, Suchendpunkt, Auswertung, Felder für Steuer und Mängel, Logo und Gestaltung.

**Geändert:** Vite durch Next.js ersetzt. Verwaltung übernommen, mit Anmeldeschutz, Kontaktknöpfen, Ergebnisfeld und besser lesbaren Kontrasten.

**Entfernt, mit Grund**

| Was | Grund |
|---|---|
| Kundenstimmen, Kundenzahl, Garantie- und TÜV-Aussagen | nicht belegt |
| `server/`, `home/project/` und zweiter Express-Server | nirgends benutzt |
| `setup_database.sql` | löschte Tabellen und legte Beispielautos an |
| Ladebildschirm, GSAP, Google Fonts, Kartenrahmen | Tempo, Datenschutz |
| altes Logo | ersetzt |

Alles Entfernte liegt im Verlauf unter `89c377b`. Datenbank, Bilder und mobile.de-Funktion wurden nicht angefasst.
