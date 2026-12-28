# Bereitschaft für KI-Agenten

| Prüfung | Vorher | Nachher (lokal) |
|---|---|---|
| Fahrzeugdaten im HTML ohne JavaScript | nein | ja |
| robots.txt, Sitemap mit Fahrzeugen | nur Grundgerüst | ja |
| Markdown über `Accept` | nein | ja |
| Link-Header, API-Verzeichnis | nein | ja |
| OpenAPI, lesende API | nein | ja |
| Suchendpunkt, llms.txt | nein | ja |
| Content-Signal | nein | Suche und KI-Antworten; Training offen |
| WebMCP | nein | vorhanden, nicht im unterstützenden Browser geprüft |
| MCP-Karte, OAuth, Bezahlprotokolle | nein | bewusst nicht |
| Lighthouse „Agentic Browsing“ | 25 | 100 |

## isitagentready.com, alte Website

Ausgeführt am 28.12.2026 für www.autosmaya.de: **Stufe 1, „Basic Web Presence“**. Bestanden: robots.txt, Sitemap, Regeln für KI-Bots. Nicht bestanden: Link-Header, Markdown, Suche für Agenten, Content-Signal, API-Verzeichnis, WebMCP und Dienste, die es hier nicht gibt.

Für die neue Fassung ist der Test erst nach dem Livegang möglich, weil er eine öffentliche Adresse braucht. Danach mit der Voreinstellung „Content Site“ wiederholen. Fehlende Punkte für MCP, OAuth und Bezahlung sind richtig so: Es gibt diese Dienste nicht.

Diese Punkte machen die Website lesbar. Sie belegen nicht, dass eine KI Autosmaya empfiehlt.
