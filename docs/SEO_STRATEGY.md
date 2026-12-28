# Suchmaschinen

## Umgesetzt

- Jede Seite kommt als fertiges HTML mit eigenem Titel, Beschreibung und Canonical im Kopf.
- Fahrzeugadresse `/fahrzeuge/marke-modell-jahr-nummer`. Ändert sich der Name, leitet die alte Adresse weiter.
- Strukturierte Daten: `AutoDealer`, `WebSite`, `BreadcrumbList`, `ItemList`, `Product`+`Car` mit `Offer`. Sie enthalten nur, was auch sichtbar ist. Google zeigt dafür keine Fahrzeug-Sonderdarstellung mehr; der Nutzen liegt in eindeutigen Daten.
- Sitemap mit allen verfügbaren Fahrzeugen, Änderungsdatum und Bildern.
- Vorschaubild beim Teilen: bei Autos das erste Foto, sonst `public/marke/teilen.png`. Wichtig für Links in WhatsApp.
- Liste und Suchtreffer nennen Anzahl und Preisspanne aus dem echten Bestand.
- **IndexNow:** Speichert die Verwaltung eine Änderung, erfahren Bing und andere teilnehmende Suchmaschinen davon. Nur auf der Live-Seite. Google nimmt nicht teil.

| Alte Adresse | Neu | Status |
|---|---|---|
| `/showroom` | `/fahrzeuge` | 301 |
| `/car/<id>` | Fahrzeugseite | 301, gelöscht: 410 |
| `/contact`, `/faq`, `/gallery`, `/legal` | `/kontakt`, `/haeufige-fragen`, `/galerie`, `/impressum` | 301 |

**Filterseiten** sind `noindex` und verweisen auf `/fahrzeuge`. Bei kleinem Bestand wären „BMW Diesel bis 10.000“ und Ähnliches leere Doppelseiten.
**Verkaufte Fahrzeuge** bleiben mit „Verkauft“ und ähnlichen Autos erreichbar, verlassen sofort Liste und Sitemap und nach 30 Tagen den Index.

## Als Nächstes

1. **Google Business Profile** mit genau einer Telefonnummer und den richtigen Zeiten. Für örtliche Suchen wichtiger als jede Änderung an der Website.
2. Search Console und Bing Webmaster Tools einrichten, Sitemap einreichen, alte Adressen vier Wochen beobachten.
3. Name, Adresse, Telefon in mobile.de, Kleinanzeigen, Instagram und Website angleichen.
4. Eine Markenseite wie „BMW gebraucht in Dortmund“ erst, wenn dauerhaft mindestens fünf passende Autos und eigener Inhalt vorhanden sind.
5. Keine Stadtteilseiten ohne eigenen Inhalt.

**Suchabsichten** (aus Ergebnisseiten abgeleitet, ohne Suchvolumen): Gebrauchtwagen Dortmund, Modell plus Dortmund, Auto verkaufen Dortmund, Auto in Zahlung geben, Gebrauchtwagen unter 10.000 Euro.
