import { revalidateTag } from 'next/cache';
import { after } from 'next/server';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/env.ts';
import { reportChanges } from '@/lib/indexnow.ts';
import { STOCK_TAG } from '@/lib/stock.ts';

/** Ruft die Verwaltung nach jeder Änderung auf: neue Preise und Verkäufe sind damit sofort sichtbar. */
export async function POST(req: Request) {
  const authorization = req.headers.get('authorization') ?? '';
  if (!/^Bearer \S+$/.test(authorization)) return new Response(null, { status: 401 });
  const user = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_ANON_KEY, authorization }, cache: 'no-store' }).catch(() => null);
  if (!user?.ok) return new Response(null, { status: 401 });
  if ((await user.json())?.app_metadata?.role !== 'admin') return new Response(null, { status: 403 });
  revalidateTag(STOCK_TAG, { expire: 0 });
  after(() => reportChanges());
  return Response.json({ ok: true });
}
