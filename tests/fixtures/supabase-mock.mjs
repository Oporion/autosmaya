// Minimaler Ersatz für Supabase (PostgREST, Auth, Storage) auf 127.0.0.1:54321.
// Nur für lokale Entwicklung und Tests: `npm run dev:mock`.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { cars } from './cars.mjs';

const PORT = Number(process.env.MOCK_PORT ?? 54321);
const IMAGE_DIR = process.env.FIXTURE_IMAGE_DIR; // optional: 1.jpg … 8.jpg
export const state = { inquiries: [], events: [], uploads: [], fail: false };

const COLORS = ['#3d4a5c', '#8a9099', '#d9dadb', '#22252a', '#c9ccd0', '#c99a1c', '#17191d', '#4a4f46'];
const placeholder = (n) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200"><rect width="1600" height="1200" fill="${COLORS[(n - 1) % 8] ?? '#666'}"/><text x="800" y="620" font-family="sans-serif" font-size="90" fill="#fff" text-anchor="middle">TESTBILD ${n}</text></svg>`;

const filterRows = (rows, params) => {
  let out = rows;
  for (const [key, raw] of params) {
    if (['select', 'order', 'limit', 'offset', 'on_conflict'].includes(key)) continue;
    const [, op, value] = raw.match(/^(\w+)\.(.*)$/s) ?? [];
    if (op === 'eq') out = out.filter((r) => String(r[key]) === value);
    if (op === 'neq') out = out.filter((r) => String(r[key]) !== value);
    if (op === 'gte') out = out.filter((r) => String(r[key]) >= value);
  }
  if (params.get('order')?.startsWith('created_at.desc')) out = [...out].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const limit = Number(params.get('limit'));
  return limit ? out.slice(0, limit) : out;
};

createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };
  const json = (status, body) => { res.writeHead(status, { ...cors, 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  const chunks = []; for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks);
  const body = () => { try { return JSON.parse(raw.toString() || 'null'); } catch { return null; } };
  const single = req.headers.accept?.includes('vnd.pgrst.object');
  const send = (rows) => (single ? (rows.length === 1 ? json(200, rows[0]) : json(406, { code: 'PGRST116', message: 'no rows' })) : json(200, rows));

  if (url.pathname === '/__state') { if (req.method === 'POST') Object.assign(state, body()); return json(200, state); }
  if (url.pathname.startsWith('/storage/v1/object/public/')) {
    const n = Number(url.pathname.match(/(\d+)-\d+\.jpg$/)?.[1] ?? 1);
    if (IMAGE_DIR) { try { const img = await readFile(`${IMAGE_DIR}/${n}.jpg`); res.writeHead(200, { ...cors, 'content-type': 'image/jpeg' }); return res.end(img); } catch { /* Platzhalter */ } }
    res.writeHead(200, { ...cors, 'content-type': 'image/svg+xml' }); return res.end(placeholder(n));
  }
  // Wie bei Supabase: neue Schlüssel sind keine JWTs und werden als Bearer abgelehnt.
  if (/^\/(rest|storage)\//.test(url.pathname) && /^Bearer sb_/.test(req.headers.authorization ?? '')) return json(401, { message: 'Invalid JWT' });
  if (state.fail) return json(503, { message: 'mock outage' });
  if (url.pathname === '/auth/v1/token') {
    const now = Math.floor(Date.now() / 1000); const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const role = body()?.email?.startsWith('fremd') ? undefined : 'admin';
    const user = { id: 'admin', aud: 'authenticated', role: 'authenticated', email: body()?.email, app_metadata: { role } };
    if (body()?.password !== 'test-passwort') return json(400, { code: 'invalid_credentials', message: 'Invalid login credentials' });
    return json(200, { access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: 'admin', exp: now + 3600, role: 'authenticated' })}.sig`, token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, refresh_token: 'r', user });
  }
  if (url.pathname === '/rest/v1/cars' && req.method === 'PATCH') { const rows = filterRows(cars, url.searchParams); rows.forEach((r) => Object.assign(r, body())); return json(200, rows); }
  if (url.pathname === '/rest/v1/inquiries' && req.method === 'PATCH') { const rows = filterRows(state.inquiries, url.searchParams); rows.forEach((r) => Object.assign(r, body())); return json(200, rows); }
  if (url.pathname === '/rest/v1/cars') return send(filterRows(cars, url.searchParams));
  if (url.pathname === '/rest/v1/inquiries') {
    if (req.method === 'POST') { const row = { id: crypto.randomUUID(), created_at: new Date().toISOString(), status: 'new', ...[].concat(body())[0] }; state.inquiries.push(row); return json(201, single ? row : [row]); }
    return send(filterRows(state.inquiries, url.searchParams));
  }
  if (url.pathname === '/rest/v1/rpc/track_event') { state.events.push(body()); return json(200, null); }
  if (url.pathname.startsWith('/storage/v1/object/upload/sign/')) {
    if (req.method === 'POST') return json(200, { url: `${url.pathname.replace('/storage/v1', '')}?token=test` });
    state.uploads.push({ path: url.pathname, bytes: raw.length, type: req.headers['content-type'] }); return json(200, { Key: url.pathname });
  }
  if (url.pathname === '/auth/v1/user') return /^Bearer (test-admin|\S+\.\S+\.sig)$/.test(req.headers.authorization ?? '') ? json(200, { id: 'admin', app_metadata: { role: 'admin' } }) : json(401, { message: 'unauthorized' });
  return json(url.pathname.startsWith('/rest/') ? 200 : 404, []);
}).listen(PORT, '127.0.0.1', () => console.log(`Supabase-Mock auf http://127.0.0.1:${PORT}`));
