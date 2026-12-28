import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHandler } from '../../supabase/functions/website/handler.ts';

const calls: { url: string; headers: Record<string, string> }[] = [];
const handler = createHandler({
  url: 'https://db.test', key: 'sb_secret_x', verify: async (t) => t === 'gut',
  fetch: (async (url: string, init: RequestInit) => { calls.push({ url, headers: init.headers as Record<string, string> }); return new Response(null, { status: 201 }); }) as typeof fetch,
});
const call = (path: string, token = 'gut', method = 'POST', body = '{}') => handler(new Request(`https://x.test/website${path}`, { method, headers: token ? { authorization: `Bearer ${token}` } : {}, ...(method === 'POST' && { body }) }));

test('Website-Funktion: ohne gültigen Ausweis kein Zugriff', async () => {
  for (const t of ['', 'falsch']) assert.equal((await call('/rest/v1/inquiries', t)).status, 401);
  assert.equal(calls.length, 0);
});
test('Website-Funktion: nur die drei erlaubten Wege', async () => {
  for (const p of ['/rest/v1/cars', '/rest/v1/inquiries/x', '/auth/v1/admin/users', '/storage/v1/object/upload/sign/ankauf-fotos/../images/1.jpg', '/storage/v1/object/upload/sign/images/1.jpg', '/storage/v1/object/upload/sign/ankauf-fotos/a%2F..%2F1.jpg']) assert.equal((await call(p)).status, 403, p);
  assert.equal((await call('/rest/v1/inquiries', 'gut', 'GET')).status, 405);
  assert.equal((await call('/rest/v1/inquiries', 'gut', 'POST', 'x'.repeat(40_000))).status, 413);
  assert.equal(calls.length, 0);
  for (const p of ['/rest/v1/inquiries', '/rest/v1/rpc/track_event', '/storage/v1/object/upload/sign/ankauf-fotos/3f2a-1/1.jpg']) assert.equal((await call(p)).status, 201, p);
  assert.equal(calls[0].url, 'https://db.test/rest/v1/inquiries');
  assert.equal(calls[0].headers.apikey, 'sb_secret_x'); assert.equal(calls[0].headers.authorization, undefined);
});
