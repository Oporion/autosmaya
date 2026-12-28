'use client';
import { createClient, type User } from '@supabase/supabase-js';

/** Nur freigegebene Konten. Das setzt auch die Datenbank durch, hier geht es um eine verständliche Meldung. */
export const isAdmin = (user?: User | null) => user?.app_metadata?.role === 'admin';

/** Nur für den Verwaltungsbereich. */
export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

/** Leert den Zwischenspeicher der Website, damit Änderungen sofort sichtbar sind (sonst nach höchstens 5 Minuten). */
export async function refreshWebsite() {
  const { data } = await supabase.auth.getSession(); if (!data.session) return;
  await fetch('/api/aktualisieren', { method: 'POST', headers: { authorization: `Bearer ${data.session.access_token}` } }).catch(() => {});
}
