# Gestaltungssystem

Quelle: `app/(site)/site.css`. Werte ändern heißt: oben bei `:root` ändern.

**Idee:** Tags ein helles Studio, nachts ein Showroom. Der Aufbau ist gleich, nur Farben, Licht und die Gestaltung der Bühne wechseln (`html[data-zeit=tag|nacht]`). Es entscheidet die Uhrzeit in Dortmund (`lib/zeit.ts`), der Knopf in der Kopfzeile übersteuert das bis zum Schließen des Tabs.

![Tag](bilder/aktuell/startseite-tag-desktop.webp)

![Nacht](bilder/aktuell/startseite-nacht-desktop.webp)

| Rolle | Tag | Nacht |
|---|---|---|
| Papier | `#FFFFFF` | `#08080A` |
| Tinte | `#111111` | `#F7F4EE` |
| Fläche | `#F1F0ED` | Verlauf `#1F1B14 → #0F0E0B` |
| Nebentext | `#5A5954` | `#BDB6A8` |
| Hauptknopf der Bühne | schwarz | Gold `#E9AE38` mit schwarzer Schrift |

Den Kontrast prüft der Browser-Test auf allen Seiten in beiden Ansichten.

**Autos:** `scripts/freistellen.py` stellt ein Auto aus einem Foto des Inserats frei, `lib/freisteller.ts` führt die Liste. Fehlt ein Eintrag, erscheint das normale Foto. Auf die Bühne kommen nur freigestellte Autos, sobald es mindestens zwei gibt.

**Schrift:** Archivo, eine variable Datei mit 50 KB, selbst gehostet. Überschriften 650 stark und leicht breiter (108 %), Preise 104 % mit gleich breiten Ziffern.
**Abstände:** 4, 8, 12, 16, 24, 32, 48 px und ein fließender großer Abstand.
**Ecken:** Knöpfe und Felder 8 px, Fotos 14 px, große Flächen 20 px, Filterwerte und Hinweise rund. **Schatten:** keine. **Klickflächen:** mindestens 44 px.
**Umbrüche:** rund 750 px (Kopfzeile), 990 px (Filter offen, Angebot neben den Fotos).

**Bewegung:** 160 ms für Rückmeldung, 320–420 ms für Übergänge. Fahrzeugfoto wandert von der Liste auf die Fahrzeugseite (View Transition). Bei „Bewegung reduzieren“ entfallen alle Animationen.

| Baustein | Bewegung | Datei |
|---|---|---|
| Bühne | Autos fahren alle 7 s herein und hinaus, mit Pausentaste; hält bei Mauszeiger, Tastatur und außerhalb des Bildes an | `Stage.tsx` |
| Preis im Schild | Ziffern rollen ein | `Motion.tsx` |
| Tag und Nacht | Wechsel öffnet sich kreisförmig vom Knopf aus | `Zeit.tsx` |
| Foto der Karte | Maus blättert durch die ersten fünf Fotos | `CardPhotos.tsx` |
| Aussage | Text füllt sich beim Scrollen, bleibt immer lesbar (3:1) | `Motion.tsx` |
| Ankauf | Schritte rollen sich aus und stapeln sich | `site.css` |

Alles, was am Scrollen hängt, ist reines CSS (`animation-timeline`). Kann ein Browser das nicht, steht der Inhalt fertig da.

**Sprache:** Sie-Form, kurze Sätze, keine Superlative. Fehlt eine Angabe, steht dort nichts oder „keine Angabe“.

**Logo:** `public/marke/`. `logo-kurz-hell.svg` auf Weiß (Kopfzeile), die dunklen Fassungen auf Schwarz, `icon.svg` als Zeichen. Nicht neu einfärben oder verzerren.
