import { createHash } from 'node:crypto';
import { AGENT_HINTS, SITE_URL } from './business.ts';

/** Antwort mit ETag und 304, 5 Minuten im CDN. */
export function cached(req: Request, body: string, type: string, init: { status?: number; headers?: Record<string, string> } = {}) {
  const etag = `"${createHash('sha256').update(body).digest('base64url').slice(0, 20)}"`;
  const status = init.status ?? 200;
  const headers = {
    'content-type': type, etag, 'x-content-type-options': 'nosniff',
    'cache-control': status === 200 ? 'public, max-age=0, s-maxage=300, stale-while-revalidate=60' : 'no-store', ...init.headers,
  };
  if (status === 200 && req.headers.get('if-none-match')?.split(/,\s*/).some((t) => t.replace(/^W\//, '') === etag)) return new Response(null, { status: 304, headers });
  return new Response(body, { status, headers });
}

/** Markdown ist eine Zweitfassung: nicht indexieren, HTML ist die maßgebliche Adresse. */
export function markdown(req: Request, text: string, canonicalPath: string, status = 200) {
  const body = `---\nagent:\n${Object.entries(AGENT_HINTS).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`).join('\n')}\n---\n\n${text}`;
  return cached(req, body, 'text/markdown; charset=utf-8', { status, headers: {
    vary: 'Accept', link: `<${SITE_URL}${canonicalPath}>; rel="canonical"`, 'x-robots-tag': 'noindex', 'x-markdown-tokens': String(Math.ceil(body.length / 3.5)),
  } });
}

export const CORS = { 'access-control-allow-origin': '*' };
