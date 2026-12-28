import { answer, answerMarkdown } from '@/lib/agent-search.ts';
import { SITE_URL } from '@/lib/business.ts';
import { cached, CORS } from '@/lib/respond.ts';
import { getStock } from '@/lib/stock.ts';
import { publicVehicle } from '@/lib/public-api.ts';

/** Suchendpunkt für KI-Agenten: GET ?q=… → Markdown, mit Accept: application/json → JSON. Nur lesend, regelbasiert. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get('q')?.trim();
  const headers = { ...CORS, vary: 'Accept', 'x-robots-tag': 'noindex' };
  if (!q) return cached(req, `# Suche\n\nBitte den Parameter q angeben, zum Beispiel ${SITE_URL}/.well-known/search?q=Diesel+unter+15000+Euro\n`, 'text/markdown; charset=utf-8', { status: 400, headers });
  const stock = await getStock();
  if (!stock.ok) return cached(req, '# Suche\n\nDer Bestand ist gerade nicht abrufbar. Bitte später erneut versuchen.\n', 'text/markdown; charset=utf-8', { status: 503, headers: { ...headers, 'retry-after': '120' } });
  const a = answer(q, stock.vehicles);
  return req.headers.get('accept')?.includes('application/json')
    ? cached(req, JSON.stringify({ ...a, vehicles: a.vehicles.map(publicVehicle) }), 'application/json; charset=utf-8', { headers })
    : cached(req, answerMarkdown(a), 'text/markdown; charset=utf-8', { headers });
}
