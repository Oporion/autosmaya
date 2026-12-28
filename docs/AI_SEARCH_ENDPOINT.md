# `/.well-known/search`

`GET /.well-known/search?q=Automatik-Benziner bis 12.000 Euro` liefert Markdown, mit `Accept: application/json` JSON.

**Wie es arbeitet:** feste Regeln, kein Sprachmodell. Preis, Kilometer, Baujahr, Leistung, Kraftstoff, Getriebe, Marke und Modell werden aus dem Satz gelesen, Fragen zu Ankauf, Probefahrt, Standort oder Zeiten aus `lib/content.ts` beantwortet. Kosten je Abfrage: null. Die Antwort kann nichts erfinden.

- Nicht verstandene Wörter werden genannt („zuverlässig“), nicht stillschweigend übergangen.
- Kein Treffer: „Dazu gibt es auf der Website keine Angabe“ plus Kontakt.
- Fehlende Frage: 400. Datenbankausfall ohne Zwischenspeicher: 503.
- Höchstens 300 Zeichen Frage und 20 Fahrzeuge.

Der Pfad folgt der Cloudflare-Beta vom 25.11.2026. Eine Norm gibt es nicht, und kein großer Assistent hat bestätigt, die Hinweise im Seitenkopf (`agent:endpoint` usw.) zu lesen. Schreibweise und Vorspann der Markdown-Fassung sind am [Original von Cloudflare](https://developers.cloudflare.com/ai-search/how-to/search-for-agents/) geprüft. Die dort zusätzlich angebotene HTTP-Methode `QUERY` fehlt, weil Next.js sie nicht unterstützt; `GET` genügt.

Cloudflares Dienst wurde nicht gewählt: Die Domain müsste über Cloudflare laufen, und ab 1.000 Abfragen im Monat fallen Gebühren an.
