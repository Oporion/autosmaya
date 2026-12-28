import { abgleichen, type Antwort, type Auto } from './abgleich.ts';

/**
 * Wird stündlich von der Datenbank aufgerufen (pg_cron, siehe Migration). Der Aufruf weist sich mit einem Schlüssel aus,
 * der nur im Tresor der Datenbank liegt. Die Zugangsdaten zu mobile.de bleiben in der vorhandenen Funktion „mobile-de-sync“.
 */
const url = Deno.env.get('SUPABASE_URL')!;
const secret = (JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>).default;
const jwt = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const key = secret ?? jwt;
const kopf = { apikey: key, ...(!key.startsWith('sb_') && { authorization: `Bearer ${key}` }) };

const db = async (path: string, init: RequestInit = {}) => {
  const r = await fetch(`${url}${path}`, { ...init, headers: { ...kopf, 'content-type': 'application/json', ...init.headers }, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`Datenbank ${r.status}: ${(await r.text()).slice(0, 160)}`); return r;
};
const mobile = async (body: unknown): Promise<Antwort> => {
  const r = await fetch(`${url}/functions/v1/mobile-de-sync`, { method: 'POST', body: JSON.stringify(body), headers: { apikey: key, authorization: `Bearer ${jwt}`, 'content-type': 'application/json' }, signal: AbortSignal.timeout(20_000) });
  return { status: r.status, data: await r.json().catch(() => null) };
};
const TYPEN: Record<string, string> = { 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png' };
const fotoSichern = async (carId: string, src: string) => {
  const r = await fetch(src, { signal: AbortSignal.timeout(15_000) }); const type = r.headers.get('content-type')?.split(';')[0] ?? '';
  if (!r.ok || !TYPEN[type]) throw new Error(`Foto ${r.status}`);
  const nummer = /([0-9a-f-]{36})/.exec(src)?.[1] ?? crypto.randomUUID(); const path = `mobile/${carId}/${nummer}.${TYPEN[type]}`;
  await db(`/storage/v1/object/car-images/${path}`, { method: 'POST', body: await r.arrayBuffer(), headers: { 'content-type': type, 'x-upsert': 'true', 'cache-control': 'max-age=31536000' } });
  return `${url}/storage/v1/object/public/car-images/${path}`;
};

Deno.serve(async (req) => {
  const schluessel = req.headers.get('x-abgleich') ?? '';
  const ok = schluessel.length > 30 && await db('/rest/v1/rpc/abgleich_erlaubt', { method: 'POST', body: JSON.stringify({ schluessel }) }).then((r) => r.json()).catch(() => false);
  if (ok !== true) return Response.json({ message: 'Kein Zugriff' }, { status: 401 });
  const { probe = false } = await req.json().catch(() => ({}));
  const melden = (row: unknown) => probe ? null : db('/rest/v1/abgleich_protokoll', { method: 'POST', body: JSON.stringify(row) }).catch((e) => console.error('[protokoll]', e));
  try {
    const ergebnis = await abgleichen({
      liste: () => mobile({ action: 'list' }), inserat: (id) => mobile({ action: 'get', id }), fotoSichern,
      autos: async () => (await db('/rest/v1/cars?select=id,brand,model,year,mileage,status,images,mobile_ad_id,mobile_offline_at&order=created_at.asc')).json() as Promise<Auto[]>,
      anlegen: async (row) => (await (await db('/rest/v1/cars?select=id', { method: 'POST', body: JSON.stringify(row), headers: { prefer: 'return=representation' } })).json())[0].id,
      aendern: async (id, row) => { await db(`/rest/v1/cars?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify(row) }); },
    }, { probe: probe === true });
    await melden({ ok: true, ergebnis }); return Response.json({ probe, ...ergebnis });
  } catch (e) {
    const fehler = e instanceof Error ? e.message : String(e); console.error('[abgleich]', fehler);
    await melden({ ok: false, ergebnis: { fehler } }); return Response.json({ fehler }, { status: 502 });
  }
});
