import 'server-only';
import { SERVICE_KEY, SUPABASE_URL } from './env.ts';

/** Schreibzugriffe mit Dienstschlüssel. Ohne Schlüssel schlägt der Aufruf fehl, statt Erfolg vorzutäuschen. */
export function db(path: string, init: { method?: string; body?: unknown; headers?: Record<string, string> } = {}) {
  if (!SERVICE_KEY) throw new Error('SUPABASE_SERVICE_ROLE_KEY fehlt');
  return fetch(`${SUPABASE_URL}${path}`, {
    method: init.method ?? 'POST', cache: 'no-store', signal: AbortSignal.timeout(8000),
    headers: { apikey: SERVICE_KEY, authorization: `Bearer ${SERVICE_KEY}`, 'content-type': 'application/json', ...init.headers },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}
