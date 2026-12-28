# Sicherheit

## Umgesetzt und getestet

| Bereich | Maßnahme |
|---|---|
| Header | Content-Security-Policy, HSTS, `nosniff`, `frame-ancestors 'none'`, Referrer- und Permissions-Policy |
| Formulare | Prüfung auf dem Server, nur eigene Herkunft, Honigtopf, höchstens 5 Anfragen in 10 Minuten je Adresse |
| Fotos | privater Speicher, nur JPEG bis 5 MB, einmalige Upload-Adressen, im Browser verkleinert (entfernt Standortdaten), beim Löschen der Anfrage mit gelöscht |
| Datenbank | neue Tabellen mit Zugriffsregeln: Fremde können weder lesen noch schreiben (an Postgres 16 geprüft) |
| Verwaltung | Weiterleitung zur Anmeldung ohne Sitzung. Datenbank, Fotos und Verwaltung nur für freigegebene Konten (`app_metadata.role = admin`) |
| Schreibzugriff | Vercel-Token statt gespeichertem Secret key, drei erlaubte Wege |
| Datenabfluss | feste Spaltenliste, JSON-LD und Markdown maskieren Freitext |
| Abhängigkeiten | 22 bekannte Schwachstellen vorher, 0 jetzt |

## Grenzen

- Die Bremse zählt je Serverinstanz. Gegen verteilte Angriffe zusätzlich die Firewall von Vercel nutzen.
- `script-src` erlaubt Inline-Skripte, weil zwischengespeicherte Seiten keine Einmalkennung tragen können. Freitext wird deshalb durchgängig maskiert.
- Fotos liegen bis zum Löschen der Anfrage im Speicher. Eine Frist festlegen, Vorschlag: sechs Monate.

## Vor dem Livegang im Supabase-Projekt prüfen

1. Nur gewünschte Konten sind freigegeben. Die Selbstregistrierung wird nicht gebraucht und kann aus bleiben.
2. Zwei-Faktor-Anmeldung für das Supabase- und Vercel-Konto.
3. Zugriffsregeln der bestehenden Tabellen und Speicher.
4. Aufrufe der mobile.de-Funktion auf Verwaltung und Abgleich beschränken. Der stündliche Abgleich selbst weist sich mit einem Schlüssel aus dem Tresor der Datenbank aus.
5. Sicherung vor dem Einspielen der Migration.

`.env` liegt im Repository und enthält nur Projektadresse und öffentlichen Schlüssel. Beides steht ohnehin im Browser. Der Dienstschlüssel gehört ausschließlich in die Vercel-Einstellungen.
