# Nicht deployen

Die Datei `index.ts` in diesem Ordner ist nur die Supabase-Beispielvorlage. Sie liefert keine Inserate.
Die Verwaltung ruft die Funktion mit `{ "action": "list" }` und `{ "action": "get", "id": "…" }` auf; die echte Fassung
liegt offenbar nur im Supabase-Projekt. Ein `supabase functions deploy` aus diesem Repository würde sie überschreiben.

Zuerst die laufende Fassung sichern:

```bash
supabase functions download mobile-de-sync
```
