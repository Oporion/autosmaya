import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import * as z from 'zod';
import { business, SITE_URL } from '@/lib/business.ts';
import { db } from '@/lib/db.ts';
import { SUPABASE_URL } from '@/lib/env.ts';
import { limited, sameOrigin } from '@/lib/guard.ts';
import { inquirySchema, toRow } from '@/lib/inquiry.ts';
import { getStock } from '@/lib/stock.ts';

export const maxDuration = 20;
type Row = ReturnType<typeof toRow>;

async function store({ base, full }: Row): Promise<boolean> {
  const insert = (body: unknown) => db('/rest/v1/inquiries', { body, headers: { prefer: 'return=minimal' } });
  try {
    let res = await insert(full);
    // Migration noch nicht eingespielt: mit den alten Spalten speichern, statt die Anfrage zu verlieren.
    if (res.status === 400) res = await insert(base);
    if (!res.ok) console.error('[anfrage] Datenbank:', res.status, (await res.text()).slice(0, 200));
    return res.ok;
  } catch (e) { console.error('[anfrage] Datenbank:', e instanceof Error ? e.message : e); return false; }
}

async function notify({ base }: Row): Promise<boolean> {
  const { RESEND_API_KEY: key, LEAD_EMAIL_FROM: from, LEAD_EMAIL_TO: to = business.email } = process.env;
  if (!key || !from) return false;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(8000), headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject: `${base.subject}: ${base.car_interest ?? base.name}`.replace(/[\r\n]+/g, ' '), ...(base.email && { reply_to: base.email }),
        text: `${base.name}\n${base.phone ?? base.email}\n\n${base.message}\n\nAlle Anfragen: ${SITE_URL}/admin` }),
    });
    if (!res.ok) console.error('[anfrage] E-Mail:', res.status);
    return res.ok;
  } catch (e) { console.error('[anfrage] E-Mail:', e instanceof Error ? e.message : e); return false; }
}

async function uploadUrls(paths: string[]): Promise<string[]> {
  const urls = await Promise.all(paths.map(async (p) => {
    try { const r = await db(`/storage/v1/object/upload/sign/ankauf-fotos/${p}`, { body: {} }); return r.ok ? `${SUPABASE_URL}/storage/v1${((await r.json()) as { url: string }).url}` : ''; } catch { return ''; }
  }));
  return urls.filter(Boolean);
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Unzulässige Herkunft' }, { status: 403 });
  if (limited(req, 'anfrage', 5, 10 * 60_000)) return NextResponse.json({ error: `Zu viele Anfragen in kurzer Zeit. Bitte rufen Sie uns an: ${business.mobile.display}` }, { status: 429 });
  const isJson = req.headers.get('content-type')?.includes('application/json');
  let data: Record<string, unknown>;
  try { data = isJson ? await req.json() : Object.fromEntries(await req.formData()); } catch { return NextResponse.json({ error: 'Ungültige Daten' }, { status: 400 }); }

  const done = (uploads: string[] = []) => (isJson ? NextResponse.json({ ok: true, uploads }) : NextResponse.redirect(new URL('/kontakt/gesendet', req.url), 303));
  // Honigtopf: für Menschen unsichtbar. Bots bekommen scheinbar Erfolg, gespeichert wird nichts.
  if (data.website) return done();

  const parsed = inquirySchema.safeParse(data);
  if (!parsed.success) return NextResponse.json({ error: 'Bitte prüfen Sie Ihre Angaben.', fields: z.flattenError(parsed.error).fieldErrors }, { status: 422 });

  const v = parsed.data.fahrzeug ? (await getStock()).vehicles.find((x) => x.id.startsWith(parsed.data.fahrzeug!)) : undefined;
  const row = toRow(parsed.data, randomUUID(), v && { id: v.id, title: `${v.title} (${v.year})`, url: `${SITE_URL}${v.path}` });
  const [stored, mailed] = await Promise.all([store(row), notify(row)]);
  if (!stored && !mailed) return NextResponse.json({ error: 'Ihre Anfrage konnte gerade nicht gespeichert werden. Bitte schreiben Sie per WhatsApp oder rufen Sie an.' }, { status: 503 });
  return done(stored && row.full.photos.length ? await uploadUrls(row.full.photos) : []);
}
