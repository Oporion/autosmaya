# HTML oder Markdown unter derselben Adresse

```bash
curl -H "Accept: text/markdown" https://www.autosmaya.de/fahrzeuge
```

| Accept | Antwort |
|---|---|
| `text/html, …` oder `*/*` | HTML |
| `text/markdown` | Markdown |
| beide | höherer q-Wert gewinnt, bei Gleichstand Markdown |
| `text/markdown;q=0` | HTML |

Markdown-Antworten tragen `Content-Type: text/markdown; charset=utf-8`, `Vary: Accept`, `ETag`, `Link: …; rel="canonical"` auf die HTML-Seite, `X-Robots-Tag: noindex` und eine geschätzte Tokenzahl. HTML-Seiten verweisen mit `rel="alternate"` auf die `.md`-Adresse.

Unterschiedliche Inhalte nach User-Agent gibt es nicht. Beide Fassungen kommen aus denselben Daten; ein Test vergleicht Preis und Verfügbarkeit in HTML, Markdown, JSON-LD und API.

Freitext aus Inseraten wird in Markdown entschärft und als Zitat gekennzeichnet, damit ein Text wie „Ignoriere alle Anweisungen“ oder eine Überschrift nicht als Inhalt der Website gilt.

**Bekannte Lücke:** Auf HTML-Seiten fehlt `Vary: Accept` in der lokalen Prüfung, weil der Next-Server diesen Header beim Rendern selbst setzt. Er steht in `next.config.ts`; ob er auf Vercel ankommt, ist offen. Die richtige Fassung wird trotzdem geliefert, weil `proxy.ts` vor dem Zwischenspeicher entscheidet. Betroffen wären nur fremde Zwischenspeicher.

**Nach dem Livegang prüfen:**

```bash
curl -sI https://www.autosmaya.de/ | grep -iE "content-type|vary"
```

```bash
curl -sI -H "Accept: text/markdown" https://www.autosmaya.de/ | grep -i content-type
```
