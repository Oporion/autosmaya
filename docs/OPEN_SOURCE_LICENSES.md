# Lizenzen

Stand: 28.12.2026, aus den installierten Paketen ausgelesen. `npm audit`: 0 bekannte Schwachstellen (vorher 22, davon 2 kritisch).

## Im Betrieb

| Paket | Version | Lizenz | Wofür |
|---|---|---|---|
| @supabase/supabase-js | 2.121.0 | MIT | Verwaltung: Anmeldung, Daten, Bilder |
| clsx | 2.1.1 | MIT | Verwaltung |
| framer-motion | 15.0.3 | MIT | Verwaltung (Bestand, nicht auf der öffentlichen Website) |
| lucide-react | 1.96.0 | ISC | Symbole |
| next | 16.5.3 | MIT | Framework |
| react | 19.3.1 | MIT | Oberfläche |
| react-dom | 19.3.1 | MIT | Oberfläche |
| react-dropzone | 14.4.1 | MIT | Verwaltung: Bild-Upload |
| react-hot-toast | 2.6.1 | MIT | Verwaltung: Meldungen |
| server-only | 0.0.1 | MIT | verhindert, dass Serverschlüssel in den Browser gelangen |
| tailwind-merge | 3.7.3 | MIT | Verwaltung |
| zod | 4.6.7 | MIT | Prüfung der Formulardaten auf dem Server |

## Nur Entwicklung und Test

| Paket | Version | Lizenz | Wofür |
|---|---|---|---|
| @axe-core/playwright | 4.14.1 | MPL-2.0 |  |
| @playwright/test | 1.66.1 | Apache-2.0 |  |
| @types/node | 22.20.8 | MIT |  |
| @types/react | 19.3.4 | MIT |  |
| @types/react-dom | 19.3.0 | MIT |  |
| autoprefixer | 10.7.1 | MIT |  |
| postcss | 8.5.35 | MIT |  |
| schema-dts | 2.1.0 | Apache-2.0 |  |
| tailwindcss | 3.4.19 | MIT |  |
| typescript | 5.9.3 | Apache-2.0 |  |

## Alle Betriebsabhängigkeiten nach Lizenz

- MIT: 59
- Apache-2.0: 19
- LGPL-3.0-or-later: 10
- Apache-2.0 AND LGPL-3.0-or-later: 3
- ISC: 3
- Apache-2.0 AND LGPL-3.0-or-later AND MIT: 1
- CC-BY-4.0: 1
- BSD-3-Clause: 1
- 0BSD: 1

`@img/sharp-libvips-*` steht unter LGPL-3.0-or-later und wird nur serverseitig von Next.js für die Bildverkleinerung genutzt, unverändert und nicht ausgeliefert.

## Weitere Bestandteile

- Schrift Archivo (Omnibus-Type), SIL Open Font License 1.1, Text in `app/fonts/OFL.txt`. Auf die benötigten Zeichen gekürzt.
- Logo: vom Inhaber gelieferte Vektordateien, kein Open Source.
- Testfotos in Dokumentationsbildern: CC BY 2.0, Urheber in [bilder/README.md](bilder/README.md). Auf der Website selbst liegen keine fremden Fotos.
