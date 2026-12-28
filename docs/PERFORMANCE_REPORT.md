# Tempo

Lighthouse 13.9.1, Handy-Einstellung, 28.12.2026, je ein Lauf, neue Startseite vier Läufe, davon der mittlere Wert. Beide Fassungen lokal, gleiche Testdaten, fremde Server gesperrt. **Laborwerte, keine Werte echter Besucher.** Die alte Seite lud im Betrieb zusätzlich Schrift, Karte und Fotos von fremden Servern, die hier fehlen.

**Tag- und Nachtansicht, echter Bestand, je ein Lauf:** Startseite 97, Liste 100, Fahrzeugseite 97. Barrierefreiheit, Best Practices und SEO überall 100. LCP 2,4 s, 1,4 s und 2,4 s, CLS überall 0. Die Tabelle zeigt die frühere Fassung mit Testdaten.

| | Startseite vorher | nachher | Liste vorher | nachher | Fahrzeug vorher | nachher |
|---|---|---|---|---|---|---|
| Performance | 66 | **99** | 71 | **100** | 73 | **97** |
| Barrierefreiheit | 94 | **100** | 83 | **100** | 88 | **97** |
| Best Practices | 77 | **100** | 81 | **100** | 81 | **100** |
| SEO | 100 | 100 | 100 | 100 | 100 | 100 |
| Agentic (experimentell) | 25 | **100** | 25 | **100** | 25 | **100** |
| LCP | 8,5 s | **1,4 s** | 6,7 s | **1,4 s** | 7,1 s | **1,4 s** |
| TBT | 230 ms | **100 ms** | 60 ms | 80 ms | 170 ms | 200 ms |
| CLS | 0 | 0 | 0 | 0 | 0,017 | **0** |
| Übertragen | 1.806 KB | **400 KB** | 1.541 KB | **464 KB** | 1.433 KB | **432 KB** |

- **Nachtrag, bewegte Startseite:** drei Läufe mit 97, 100 und 99 Punkten, LCP 2,4 s (erster Lauf), dann 1,5 s, 390 KB. Fahrzeugseite 99 Punkte, Barrierefreiheit 100.
- SEO stand schon vorher auf 100, obwohl jede Seite den Titel der Startseite trug. Die Note prüft das nicht.
- Der erste Lauf der Startseite lag bei 2,5 s LCP, weil das Bild noch verkleinert werden musste. Danach 1,3 bis 1,4 s.
- TBT ist bei Liste (+20 ms) und Fahrzeug (+30 ms) etwas höher, weil die Seite sofort Inhalte zeigt und danach aktiviert wird. Unter 200 ms gilt als gut; die Fahrzeugseite liegt genau auf der Grenze, ein früherer Lauf ergab 90 ms.
- 97 bei der Fahrzeugseite: Während der Messung verdeckte die feste Kontaktleiste kurz ein Bedienelement. Beim Scrollen ist es frei.

**Wodurch schneller:** fertiges HTML, kein Ladebildschirm, eine Schriftdatei mit 50 KB, Bilder als AVIF/WebP in passender Größe, keine Animationsbibliothek.

**Nach dem Livegang:** echte Werte in der Search Console nach vier Wochen ansehen, besonders INP. Ziel: LCP unter 2,5 s, INP unter 200 ms, CLS unter 0,1.

![Startseite](bilder/startseite-handy.webp)
