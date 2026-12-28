import { SITE_URL } from '@/lib/business.ts';
import { cached, CORS } from '@/lib/respond.ts';

/** RFC 9727 */
export const GET = (req: Request) => cached(req, JSON.stringify({ linkset: [{
  anchor: `${SITE_URL}/api/fahrzeuge`,
  'service-desc': [{ href: `${SITE_URL}/openapi.json`, type: 'application/vnd.oai.openapi+json;version=3.1' }],
  'service-doc': [{ href: `${SITE_URL}/llms.txt`, type: 'text/plain' }],
}] }), 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"', { headers: CORS });
