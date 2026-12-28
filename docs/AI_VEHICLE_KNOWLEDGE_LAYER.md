# Eindeutiges Wissen je Fahrzeug

Quelle ist allein die Tabelle `cars`. `toVehicle()` in `lib/vehicle.ts` macht daraus Fakten, `vehicleFaq()` in `lib/markdown.ts` Antworten.

| Regel | Beispiel |
|---|---|
| Fehlt ein Wert, fehlt er überall | Corsa ohne Kraftstoffangabe: keine Zeile, in der API `null` |
| Voreinstellungen gelten nicht als Angabe | „0 Vorbesitzer“ wird nicht gezeigt |
| Kein Häkchen ist kein Beweis | nie „unfallfrei“, nur „Unfallfahrzeug“, wenn es eingetragen ist |
| Garantie nicht verallgemeinern | „Umfang und Bedingungen nennen wir auf Anfrage“ |
| Steuer je Fahrzeug | Differenz- oder Regelbesteuerung, sonst „auf Anfrage“ |
| Verfügbarkeit mit Datum | „Letzte Änderung am Datensatz“ |
| Interne Spalten bleiben intern | feste Spaltenliste, durch Test abgesichert |

Je Fahrzeug entstehen: HTML-Seite, `.md`, JSON-LD, API-Eintrag und fünf Fragen mit Antwort (Preis, Verfügbarkeit, Ausstattung, Probefahrt, Inzahlungnahme).

Die Qualität hängt an der Pflege: Kraftstoff, Getriebe, Leistung, HU, Vorbesitzer, Steuer und Mängel ausfüllen.
