/** Die VITE_-Namen stammen aus dem alten Projekt und bleiben gültig, damit das Vercel-Projekt ohne Umstellung läuft. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY ?? '';
/** Nur auf dem Server. Nötig für Anfragen, Foto-Uploads und Ereigniszählung. */
export const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
/** Neue Schlüssel (`sb_…`) sind keine JWTs: Supabase nimmt sie nur im Feld `apikey` an, alte Schlüssel zusätzlich als Bearer. */
export const keyHeaders = (key: string): Record<string, string> => key.startsWith('sb_') ? { apikey: key } : { apikey: key, authorization: `Bearer ${key}` };
