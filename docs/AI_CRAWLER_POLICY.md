# Umgang mit KI-Crawlern

`/robots.txt` erlaubt Suchmaschinen und KI-Suche, sperrt nur `/admin` und zwei Schreib-Endpunkte und sendet `Content-Signal: search=yes, ai-input=yes`. Zu **KI-Training** steht bewusst nichts dort: Das entscheidet der Inhaber über `AI_TRAINING` in `lib/business.ts`.

| Zweck | Beispiele | Regel |
|---|---|---|
| Suche | Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot, PerplexityBot, Applebot, DuckAssistBot | erlaubt |
| Abruf für einen Nutzer | ChatGPT-User, Claude-User, Perplexity-User | erlaubt; einige halten sich nach eigener Aussage nicht an robots.txt |
| Training | GPTBot, ClaudeBot, CCBot, Applebot-Extended, `__usage_ai-training` | offen; bei `false` gesperrt |
| Google-Extended | steuert Training **und** Antworten in Gemini | auch bei `false` erlaubt, sonst fehlt Autosmaya in Gemini |

**Empfehlung:** Nicht sperren. Fahrzeugdaten sind Werbung, kein schützenswerter Inhalt. Wer widersprechen will, verliert dadurch keine KI-Suche außer in Randfällen.

Das gemeinsame Token `__usage_ai-training` ist laut Bing ab 01.02.2027 wirksam. Content-Signal ist freiwillig; kein großer Anbieter hat die Befolgung bestätigt. Auf User-Agents wird nirgends anders reagiert: Alle sehen dieselben Inhalte. Quellen: [Bing](https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d), [OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518), [Google](https://developers.google.com/search/blog/2026/10/ai-training-control), Suchauszüge vom 28.12.2026.
