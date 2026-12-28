# Gestaltungssystem

Quelle: `app/(site)/site.css`. Werte ändern heißt: oben bei `:root` ändern.

**Idee:** Weiße Ausstellungsfläche, viel Abstand, Gold nur für Handlung und Marke. Die Schräge aus dem Logo kommt einmal vor: als Schnitt im Kopfbild. Schwarz tragen nur die Ankauf-Fläche und die Fußzeile.

| Farbe | Wert | Einsatz | Kontrast |
|---|---|---|---|
| Tinte | `#0A0A0B` | Text, Fuß, Ankauf-Fläche | 19,8:1 auf Weiß |
| Papier | `#FFFFFF` | Kopf, Startbereich, Fahrzeuge | |
| Nebel | `#F5F5F4` | Anfrage, Standort, ruhige Knöpfe | |
| Linie | `#E4E4E2` | Trennlinien, nur Schmuck | |
| Grau | `#5B606A` | Nebentext | 6,3:1 auf Weiß, 5,8:1 auf Nebel |
| Gold | `#E9AE38`, beim Zeigen `#DD9A1C` | Hauptknopf mit schwarzer Schrift | Schwarz darauf 10:1 und 8,2:1 |
| Goldverlauf | `#EDB94C → #DD9A1C → #C67F0A` | nur die Schnittkante | |
| Goldtext | `#855200` | Gold auf hellem Grund | mindestens 6:1 |

Helles Gold steht nie als Text auf Weiß (nur 1,8:1).

**Schrift:** Archivo, eine variable Datei mit 50 KB, selbst gehostet. Überschriften 650 stark und leicht breiter (108 %), Preise 104 % mit gleich breiten Ziffern.
**Abstände:** 4, 8, 12, 16, 24, 32, 48 px und ein fließender großer Abstand.
**Ecken:** Knöpfe und Felder 8 px, Fotos 14 px, große Flächen 20 px, Filterwerte und Hinweise rund. **Schatten:** keine. **Klickflächen:** mindestens 44 px.
**Umbrüche:** rund 750 px (Kopfzeile), 990 px (Filter offen, Angebot neben den Fotos).

**Bewegung:** 160 ms für Rückmeldung, 320–420 ms für Übergänge. Fahrzeugfoto wandert von der Liste auf die Fahrzeugseite (View Transition). Nichts bewegt sich von allein, kein Inhalt wird eingeblendet. Bei „Bewegung reduzieren“ entfallen alle Animationen.

**Sprache:** Sie-Form, kurze Sätze, keine Superlative. Fehlt eine Angabe, steht dort nichts oder „keine Angabe“.

**Logo:** `public/marke/`. `logo-kurz-hell.svg` auf Weiß (Kopfzeile), die dunklen Fassungen auf Schwarz, `icon.svg` als Zeichen. Nicht neu einfärben oder verzerren.
