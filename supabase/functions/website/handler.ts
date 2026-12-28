/** Reicht genau drei Schreibzugriffe der Website weiter. Alles andere wird abgelehnt. */
const ALLOWED = [
  /^\/rest\/v1\/inquiries$/,
  /^\/rest\/v1\/rpc\/track_event$/,
  /^\/storage\/v1\/object\/upload\/sign\/ankauf-fotos\/[\w-]+(\/[\w-]+)*\.jpg$/,
];
const MAX_BYTES = 32_000;

type Options = { url: string; key: string; verify: (token: string) => Promise<boolean>; fetch?: typeof fetch };

export const createHandler = ({ url, key, verify, fetch: send = fetch }: Options) => async (req: Request): Promise<Response> => {
  const fail = (status: number, message: string) => Response.json({ message }, { status });
  if (req.method !== 'POST') return fail(405, 'Nur POST');
  const token = /^Bearer (\S+)$/.exec(req.headers.get('authorization') ?? '')?.[1];
  if (!token || !(await verify(token).catch(() => false))) return fail(401, 'Kein gültiger Ausweis');
  const path = new URL(req.url).pathname.replace(/^(\/functions\/v1)?\/website/, '');
  if (!ALLOWED.some((p) => p.test(path))) return fail(403, 'Nicht erlaubt');
  const body = await req.text();
  if (body.length > MAX_BYTES) return fail(413, 'Zu groß');
  const res = await send(`${url}${path}`, {
    method: 'POST', body,
    headers: { apikey: key, ...(!key.startsWith('sb_') && { authorization: `Bearer ${key}` }), 'content-type': 'application/json', prefer: 'return=minimal' },
  });
  return new Response([204, 304].includes(res.status) ? null : await res.text(), { status: res.status, headers: { 'content-type': 'application/json' } });
};
