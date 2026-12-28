import { expect, test } from '@playwright/test';

// Schnittstellen, SEO und Lesbarkeit für KI-Agenten. Läuft einmal, unabhängig vom Gerät.
test.skip(({ isMobile }) => isMobile);
const SLK = '/fahrzeuge/mercedes-benz-slk-200-2016-b2e1d4c3'; const BASE = 'http://localhost:3200';
const md = { accept: 'text/markdown' };

test('HTML enthält Fahrzeugdaten ohne JavaScript, eigene Titel und Canonicals', async ({ request }) => {
  const seen = new Set<string>();
  for (const p of ['/', '/fahrzeuge', SLK, '/fahrzeugankauf', '/service', '/kontakt', '/haeufige-fragen', '/impressum']) {
    const r = await request.get(p); expect(r.status()).toBe(200); const h = await r.text(); const title = h.match(/<title>(.*?)<\/title>/)![1]; expect(seen.has(title), title).toBe(false); seen.add(title);
    expect(h).toContain(`<link rel="canonical" href="${BASE}${p === '/' ? '' : p}"`); expect(h).toContain('type="text/markdown"'); expect(r.headers()['vary']).toContain('Accept');
  }
  const h = await (await request.get(SLK)).text(); for (const x of ['21.900 €', '78.400 km', 'Klimaautomatik']) expect(h).toContain(x);
});
test('Content Negotiation, .md-Adressen, ETag', async ({ request }) => {
  for (const p of ['/', '/fahrzeuge', SLK, '/kontakt', '/impressum']) {
    const a = await request.get(p, { headers: md }); expect(a.headers()['content-type']).toBe('text/markdown; charset=utf-8'); expect(a.headers()['vary']).toContain('Accept'); expect(a.headers()['link']).toContain('rel="canonical"');
    const b = await request.get(p === '/' ? '/index.md' : `${p}.md`); expect(await b.text()).toBe(await a.text());
    expect((await request.get(p, { headers: { ...md, 'if-none-match': a.headers()['etag'] } })).status()).toBe(304);
    expect((await request.get(p, { headers: { accept: '*/*' } })).headers()['content-type']).toContain('text/html');
  }
  expect((await request.get('/fahrzeuge/gibts-nicht-00000000.md')).status()).toBe(404); expect((await request.get('/admin', { headers: md })).headers()['content-type']).toContain('text/html');
});
test('HTML, Markdown, JSON-LD und API nennen dieselben Werte', async ({ request }) => {
  const h = await (await request.get(SLK)).text(); const m = await (await request.get(`${SLK}.md`)).text(); const j = await (await request.get('/api/fahrzeuge/b2e1d4c3')).json();
  const ld = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((x) => JSON.parse(x[1])); const car = ld.find((x) => Array.isArray(x['@type']) && x['@type'].includes('Car'));
  expect(car.offers.price).toBe(21900); expect(j.price.amount).toBe(21900); expect(m).toContain('Preis: 21.900 €'); expect(h).toContain('21.900 €'); expect(car.offers.availability).toBe('https://schema.org/InStock'); expect(j.availability).toBe('available'); expect(m).toContain('Verfügbarkeit: verfügbar'); expect(ld.some((x) => x['@type'] === 'BreadcrumbList')).toBe(true);
});
test('Fahrzeug finden, vergleichen und Kontakt ermitteln wie ein Agent', async ({ request }) => {
  const llms = await (await request.get('/llms.txt')).text(); expect(llms).toMatch(/^# Autosmaya/); for (const u of [...llms.matchAll(/\]\((http[^)]+)\)/g)].map((x) => x[1])) expect((await request.get(u.replace(BASE, ''))).status(), u).toBe(200);
  const s = await request.get('/.well-known/search?q=Automatik-Benziner+bis+15.000+Euro+unter+150.000+km'); expect(await s.text()).toMatch(/1 verfügbar[\s\S]*Volkswagen Scirocco R/);
  const j = await (await request.get('/.well-known/search?q=Mercedes', { headers: { accept: 'application/json' } })).json(); expect(j.total).toBe(1); expect((await request.get(new URL(j.vehicles[0].url).pathname)).status()).toBe(200);
  expect((await request.get('/.well-known/search')).status()).toBe(400); expect(await (await request.get('/kontakt.md')).text()).toContain('+4915153366666');
  expect((await request.get('/.well-known/api-catalog')).headers()['content-type']).toContain('application/linkset+json'); expect((await (await request.get('/openapi.json')).json()).openapi).toBe('3.1.0');
});
test('Verkauft, gelöscht, falscher Slug, alte Adressen', async ({ request }) => {
  const get = (p: string) => request.get(p, { maxRedirects: 0 });
  const map = await (await request.get('/sitemap.xml')).text(); expect((map.match(/<loc>/g) ?? []).length).toBe(18); expect(map).not.toContain('118i');
  const sold = await (await get('/fahrzeuge/bmw-118i-x-' + (await soldId(request, '118i')))); expect(sold.status()).toBe(308);
  const page = await (await request.get(sold.headers()['location'])).text(); expect(page).toContain('Dieses Fahrzeug ist verkauft.'); expect(page).toContain('SoldOut'); expect(page).not.toContain('id="anfrage"');
  expect((await get('/fahrzeuge/x-00000000')).status()).toBe(404); expect((await get('/irgendwas')).status()).toBe(404);
  for (const [a, b] of [['/showroom', '/fahrzeuge'], ['/contact', '/kontakt'], ['/faq', '/haeufige-fragen'], ['/gallery', '/galerie'], ['/legal', '/impressum']]) { const r = await get(a); expect(r.status()).toBe(301); expect(r.headers()['location']).toBe(b); }
  expect((await get('/car/00000000-0000-0000-0000-000000000000')).status()).toBe(410);
  const cars = await (await fetch('http://127.0.0.1:54331/rest/v1/cars?select=id')).json() as { id: string }[]; const slk = cars.find((c) => c.id.startsWith('b2e1d4c3'))!; const r = await get(`/car/${slk.id}`); expect(r.status()).toBe(301); expect(r.headers()['location']).toContain(SLK);
});
const soldId = async (_: unknown, model: string) => ((await (await fetch('http://127.0.0.1:54331/rest/v1/cars?select=id')).json()) as { id: string; model: string }[]).find((c) => c.model === model)!.id.slice(0, 8);
test('Filterseiten sind nicht indexierbar, Kampagnenlinks schon', async ({ request }) => {
  expect(await (await request.get('/fahrzeuge?marke=BMW')).text()).toContain('content="noindex, follow"'); expect(await (await request.get('/fahrzeuge?utm_source=x')).text()).not.toContain('noindex'); expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: ');
});
test('Sicherheit: Header, Herkunft, Honigtopf, Bremse, Cache-Schutz', async ({ request }) => {
  const h = (await request.get('/')).headers(); expect(h['content-security-policy']).toContain("frame-ancestors 'none'"); expect(h['x-content-type-options']).toBe('nosniff'); expect(h['x-powered-by']).toBeUndefined();
  const data = { kind: 'allgemein', name: 'Bot Test', kontakt: 'test@example.org', nachricht: 'x' }; const post = (headers: Record<string, string>, d: object = data) => request.post('/api/anfrage', { data: d, headers });
  expect((await post({ origin: 'https://boese.example' })).status()).toBe(403); expect((await post({})).status()).toBe(403);
  const own = { origin: BASE, 'x-real-ip': '10.99.0.1' }; expect((await post(own, { ...data, name: 'Honig', website: 'x' })).status()).toBe(200); expect(JSON.stringify(await (await fetch('http://127.0.0.1:54331/__state')).json())).not.toContain('Honig');
  const codes = []; for (let i = 0; i < 6; i++) codes.push((await post(own)).status()); expect(codes.at(-1)).toBe(429);
  expect((await request.post('/api/aktualisieren')).status()).toBe(401); expect((await request.post('/api/aktualisieren', { headers: { authorization: 'Bearer falsch' } })).status()).toBe(401); expect((await request.post('/api/aktualisieren', { headers: { authorization: 'Bearer test-admin' } })).status()).toBe(200);
  expect((await request.post('/api/ereignis', { headers: { origin: BASE }, data: { name: 'erfunden' } })).status()).toBe(400);
});
