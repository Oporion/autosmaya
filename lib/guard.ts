import 'server-only';

const hits = new Map<string, number[]>();
/** Bremse je Serverinstanz. Fängt einfache Skripte ab; gegen verteilte Angriffe zusätzlich die Vercel-Firewall nutzen. */
export function limited(req: Request, bucket: string, max: number, windowMs: number): boolean {
  const ip = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'lokal';
  const key = `${bucket}:${ip}`; const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now); hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > windowMs) hits.delete(k);
  return recent.length > max;
}
/** Browser senden bei POST immer Origin. Fremde Herkunft wird abgewiesen (CSRF). */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin'); if (!origin) return false;
  try { return new URL(origin).host === (req.headers.get('x-forwarded-host') ?? req.headers.get('host')); } catch { return false; }
}
