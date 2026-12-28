# Tempo

Lighthouse 13.9.1, Handy-Einstellung, 28.12.2026, je ein Lauf. Beide Fassungen lokal, gleiche Testdaten, fremde Server gesperrt. **Laborwerte, keine Werte echter Besucher.** Die alte Seite lud im Betrieb zusätzlich Schrift, Karte und Fotos von fremden Servern, die hier fehlen.

| | Startseite vorher | nachher | Liste vorher | nachher | Fahrzeug vorher | nachher |
|---|---|---|---|---|---|---|
| Performance | 66 | **97** | 71 | **100** | 73 | **100** |
| Barrierefreiheit | 94 | **100** | 83 | **100** | 88 | **97** |
| Best Practices | 77 | **100** | 81 | **100** | 81 | **100** |
| SEO | 100 | 100 | 100 | 100 | 100 | 100 |
| Agentic (experimentell) | 25 | **100** | 25 | **100** | 25 | **100** |
| LCP | 8,5 s | **2,2 s** | 6,7 s | **1,4 s** | 7,1 s | **1,3 s** |
| TBT | 230 ms | **140 ms** | 60 ms | 90 ms | 170 ms | **90 ms** |
| CLS | 0 | 0 | 0 | 0 | 0,017 | **0** |
| Übertragen | 1.806 KB | **379 KB** | 1.541 KB | **464 KB** | 1.433 KB | **414 KB** |

- SEO stand schon vorher auf 100, obwohl jede Seite den Titel der Startseite trug. Die Note prüft das nicht.
- TBT der Liste ist um 30 ms gestiegen, weil die Seite jetzt sofort Inhalte zeigt und danach aktiviert wird. Unter 200 ms gilt als gut.
- 97 bei der Fahrzeugseite: Während der Messung verdeckte die feste Kontaktleiste kurz ein Bedienelement. Beim Scrollen ist es frei.

**Wodurch schneller:** fertiges HTML, kein Ladebildschirm, eine Schriftdatei mit 50 KB, Bilder als AVIF/WebP in passender Größe, keine Animationsbibliothek.

**Nach dem Livegang:** echte Werte in der Search Console nach vier Wochen ansehen, besonders INP. Ziel: LCP unter 2,5 s, INP unter 200 ms, CLS unter 0,1.

![Startseite](bilder/startseite-handy.webp)
