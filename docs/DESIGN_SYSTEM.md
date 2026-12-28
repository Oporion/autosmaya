# Gestaltungssystem

Quelle: `app/(site)/site.css`. Werte ändern heißt: oben bei `:root` ändern.

**Idee:** Schwarzer Rahmen, helle Ausstellungsfläche, Gold nur für Handlung und Marke. Die Schräge aus dem Logo kommt zweimal vor: als Schnitt im Kopfbild und als kleine Ecke, wenn man auf eine Karte zeigt.

| Farbe | Wert | Einsatz | Kontrast |
|---|---|---|---|
| Tinte | `#0A0A0B` | Kopf, Fuß, Text | 19,8:1 auf Weiß |
| Papier | `#FFFFFF` | Flächen für Fahrzeuge | |
| Nebel | `#F2F3F5` | Formularfläche, ruhige Knöpfe | |
| Grau | `#5B606A` | Nebentext | 6,3:1 auf Weiß |
| Gold | `#EDB94C → #DD9A1C → #C67F0A` | Hauptknopf mit schwarzer Schrift, Schnittkante | Schwarz darauf mindestens 6:1 |
| Goldtext | `#855200` | Gold auf hellem Grund | über 6:1 |

Helles Gold steht nie als Text auf Weiß (nur 1,8:1).

**Schrift:** Archivo, eine variable Datei mit 50 KB, selbst gehostet. Überschriften breit gestellt (125 %), Preise 112 % mit gleich breiten Ziffern.
**Abstände:** 4, 8, 12, 16, 24, 32, 48 px und ein fließender großer Abstand.
**Ecken:** 2 px. **Schatten:** keine. **Klickflächen:** mindestens 44 px.
**Umbrüche:** rund 750 px (Kopfzeile), 990 px (Filter offen, Angebot neben den Fotos).

**Bewegung:** 160 ms für Rückmeldung, 320–420 ms für Übergänge. Fahrzeugfoto wandert von der Liste auf die Fahrzeugseite (View Transition). Nichts bewegt sich von allein, kein Inhalt wird eingeblendet. Bei „Bewegung reduzieren“ entfallen alle Animationen.

**Sprache:** Sie-Form, kurze Sätze, keine Superlative. Fehlt eine Angabe, steht dort nichts oder „keine Angabe“.

**Logo:** `public/marke/`. `logo-kurz-dunkel.svg` auf Schwarz, `logo-kurz-hell.svg` auf Weiß, `icon.svg` als Zeichen. Nicht neu einfärben oder verzerren.
