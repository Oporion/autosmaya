# Aufbau für KI-Agenten

| Baustein | Adresse | Status | Entscheidung |
|---|---|---|---|
| Sauberes HTML mit Beschriftungen | alle Seiten | bewährt | umgesetzt, wichtigster Teil |
| Markdown-Fassung | `Accept: text/markdown` oder `.md` | bewährt | umgesetzt |
| Fahrzeug-API | `/api/fahrzeuge`, `/api/fahrzeuge/{nummer}` | bewährt | umgesetzt, nur lesend |
| OpenAPI | `/openapi.json` | Standard | umgesetzt |
| API-Verzeichnis | `/.well-known/api-catalog` | Standard (RFC 9727) | umgesetzt |
| Suche | `/.well-known/search?q=` | experimentell | umgesetzt, eine Datei, leicht entfernbar |
| llms.txt, llms-full.txt | `/llms.txt` | Vorschlag | umgesetzt, wird automatisch erzeugt |
| WebMCP | im Browser | experimentell | umgesetzt, nur mit Unterstützung aktiv, nur lesend |
| MCP-Server | – | Standard | später, wenn ein Kanal ihn nutzt |
| A2A-Karte, Agent Skills | – | experimentell | nein: Es gibt keinen Agenten, den man ankündigen könnte |
| agents.json, NLWeb, UCP, ACP, Bezahlprotokolle | – | Hype für diesen Fall | nein |

**Grenze:** Agenten dürfen lesen, nicht absenden. Anfragen enthalten personenbezogene Daten und werden vom Menschen selbst abgeschickt.

WebMCP konnte nur auf „stört ohne Unterstützung nicht“ geprüft werden. Ein Browser mit aktivem Versuch stand nicht zur Verfügung.
