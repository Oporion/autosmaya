# Änderungen

## 28.12.2026: Stündlicher Abgleich mit mobile.de

Neue Funktion `bestand-abgleich`, jede Stunde um :07 von der Datenbank gestartet. Fehlende Inserate werden angelegt, beendete Inserate gehen offline und bleiben in der Galerie, alle Fotos werden in den eigenen Speicher kopiert. Der erste Lauf hat 5 Fahrzeuge angelegt. 5 ältere ohne Inserat gingen offline. Ausschalten: `select cron.unschedule('bestand-abgleich');`

Die Galerie zeigt jetzt auch Autos, die nicht mehr verfügbar sind. Statt „verkauft“ heißt es „nicht mehr verfügbar“, weil ein beendetes Inserat kein Verkauf sein muss.

## 28.12.2026: Finanzierung entfernt

Autosmaya bietet keine Finanzierung an. Kachel, Frage, Formularauswahl und Hinweise sind weg.

## 28.12.2026: Tag- und Nachtansicht

Tagsüber ein helles Studio, von 19 bis 7 Uhr (Dortmunder Zeit) ein dunkler Showroom mit Lichtrahmen und Modellname. Umschalten mit Sonne oder Mond in der Kopfzeile. Freigestellte Autos fahren auf der Bühne herein und hinaus.

## 28.12.2026: Bewegung und neue Startseite

Dunkle Bühne mit wechselnden Autos, Karten zum Durchblättern, Bewegung beim Scrollen, große Schrift. Vorschaubilder beim Teilen, IndexNow, mehr strukturierte Daten.

## 28.12.2026: Datenbank eingerichtet

Tabellen für Anfragen und Zähler, privater Speicher für Ankauffotos, Funktion `website`. Verwaltung nur noch für freigegebene Konten. Auf der Vercel-Vorschau getestet: Ankaufanfrage mit Foto, Probefahrt, Zähler, echte Fahrzeugfotos.

## 28.12.2026: Vorbereitung auf die neuen Supabase-Schlüssel

`sb_publishable_…` und `sb_secret_…` funktionieren jetzt neben den alten Schlüsseln, die Supabase Anfang 2027 abschaltet. Die Datenbank-Erweiterung gibt ihre Tabellen ausdrücklich frei, weil Supabase das seit Oktober 2026 nicht mehr von selbst tut.

## 28.12.2026: Ruhigere, hellere Gestaltung

Weißer Kopf und Startbereich, mehr Abstand, leichtere Überschriften, runde Ecken, ein flacher Goldton statt Verlauf. Das goldene Ankauf-Band ist jetzt eine dunkle Fläche. Im Startbereich steht das zweite Fahrzeugfoto, weil das erste oft eine Werbemontage mit Text ist.

## 28.12.2026: Reparatur der alten Website (live, `378b981` auf `main`)

Unterseiten öffnen sich wieder direkt statt mit 404. Das Kontaktformular meldete einen Versand, den es nicht gab; es öffnet jetzt WhatsApp oder E-Mail mit fertigem Text. Zurück: diesen Commit rückgängig machen oder in Vercel die vorige Version wählen.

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
