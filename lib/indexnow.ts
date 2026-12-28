import 'server-only';
import { SITE_URL } from './business.ts';
import { getStock } from './stock.ts';

/** Kein Geheimnis: Suchmaschinen prüfen den Schlüssel unter /<Schlüssel>.txt (Datei in public/). */
const KEY = '600ae2da91c6bda2cd18c8d5e3639015';

/** Meldet geänderte Fahrzeugseiten an Bing und Co. (indexnow.org). Nur auf der Live-Seite, nie aus der Vorschau. */
export async function reportChanges(now = Date.now()): Promise<void> {
  if (process.env.VERCEL_ENV !== 'production') return;
  const changed = (await getStock()).vehicles.filter((v) => now - Date.parse(v.updatedAt) < 10 * 60_000).map((v) => SITE_URL + v.path);
  await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, signal: AbortSignal.timeout(5000),
    body: JSON.stringify({ host: new URL(SITE_URL).host, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList: [`${SITE_URL}/`, `${SITE_URL}/fahrzeuge`, ...changed] }),
  }).catch((e) => console.error('[indexnow]', e instanceof Error ? e.message : e));
}
