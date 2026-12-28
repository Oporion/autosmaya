# Umsetzungsplan

| Prio | Aufgabe | Nutzen | Aufwand | Kosten | Risiko | Stand |
|---|---|---|---|---|---|---|
| P0 | Formular, das Anfragen wirklich speichert | sehr hoch | mittel | 0 € | gering | gebaut, Schlüssel fehlt |
| P0 | HTML vom Server, eigene Fahrzeugseiten, Weiterleitungen | sehr hoch | hoch | 0 € | mittel | fertig |
| P0 | Unbelegte Aussagen und fremde Dienste entfernt | hoch | gering | 0 € | gering | fertig |
| P0 | Angaben bestätigen, Rechtstexte prüfen | hoch | gering | Anwalt | hoch ohne Prüfung | offen |
| P1 | Neue Marke und Oberfläche | hoch | hoch | 0 € | gering | fertig |
| P1 | Ankauf mit Fotos | hoch | mittel | 0 € | gering | gebaut, Migration fehlt |
| P1 | Messung und Auswertung | hoch | mittel | 0 € | gering | gebaut, Migration fehlt |
| P1 | Google Business Profile, Bewertungen | sehr hoch | gering | 0 € | gering | Betrieb |
| P2 | Markdown, API, Suche für Agenten | gering, wachsend | mittel | 0 € | gering | fertig |
| P2 | Automatischer mobile.de-Abgleich | mittel | mittel | 0 € | mittel | wartet auf laufende Funktion |
| P2 | Benachrichtigung bei Suchaufträgen | mittel | mittel | 0 € | Einwilligung nötig | später |
| P3 | Google-Fahrzeuganzeigen | offen | mittel | Budget | mittel | nach Messung |
| P3 | CRM, Terminkalender, MCP-Server | gering | hoch | offen | mittel | bei Bedarf |

## Livegang

1. Punkte 1–7 aus [OFFENE_PUNKTE.md](OFFENE_PUNKTE.md) erledigen.
2. Vorschau auf Vercel mit echten Fahrzeugen durchsehen, Testanfrage mit Foto stellen.
3. Branch übernehmen. Danach Startseite, ein Fahrzeug, eine alte Adresse und das Formular prüfen.

## Zurück zur alten Version

In Vercel das vorige Deployment auswählen und „Instant Rollback“. Der alte Quellcode ist der Commit `89c377b`. Die Migration ergänzt nur und stört die alte Website nicht.
