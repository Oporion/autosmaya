import 'server-only';
import { headers } from 'next/headers';
import { keyHeaders, SERVICE_KEY, SUPABASE_ANON_KEY, SUPABASE_URL } from './env.ts';

/**
 * Schreibzugriffe. Auf Vercel weist sich der Server mit dem kurzlebigen Vercel-Token gegenüber der
 * Supabase-Funktion `website` aus; ein Secret key ist dort nicht nötig. Mit `SUPABASE_SERVICE_ROLE_KEY` geht es direkt.
 * Ohne beides schlägt der Aufruf fehl, statt Erfolg vorzutäuschen.
 */
export async function db(path: string, init: { body?: unknown; headers?: Record<string, string> } = {}) {
  const token = SERVICE_KEY ? null : (await headers()).get('x-vercel-oidc-token');
  if (!SERVICE_KEY && !token) throw new Error('Kein Schreibzugang: weder Vercel-Token noch SUPABASE_SERVICE_ROLE_KEY');
  return fetch(token ? `${SUPABASE_URL}/functions/v1/website${path}` : `${SUPABASE_URL}${path}`, {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(8000),
    headers: { ...(token ? { apikey: SUPABASE_ANON_KEY, authorization: `Bearer ${token}` } : keyHeaders(SERVICE_KEY)), 'content-type': 'application/json', ...init.headers },
    body: JSON.stringify(init.body ?? {}),
  });
}
