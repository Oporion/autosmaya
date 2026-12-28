import * as z from 'zod';
import { db } from '@/lib/db.ts';
import { SERVICE_KEY } from '@/lib/env.ts';
import { EVENTS } from '@/lib/events.ts';
import { limited, sameOrigin } from '@/lib/guard.ts';

const schema = z.object({ name: z.enum(EVENTS), fahrzeug: z.string().regex(/^[0-9a-f]{8}$/).nullish(), quelle: z.string().regex(/^[\w. -]{1,40}$/).catch('Direkt') });

export async function POST(req: Request) {
  const empty = (status = 204) => new Response(null, { status });
  if (!sameOrigin(req)) return empty(403);
  if (limited(req, 'ereignis', 120, 60_000)) return empty(429);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return empty(400);
  if (!SERVICE_KEY) return empty();
  try {
    const { name, fahrzeug, quelle } = parsed.data;
    const res = await db('/rest/v1/rpc/track_event', { body: { p_name: name, p_car: fahrzeug ?? '', p_source: quelle } });
    if (!res.ok) console.error('[ereignis]', res.status);
  } catch (e) { console.error('[ereignis]', e instanceof Error ? e.message : e); }
  return empty();
}
