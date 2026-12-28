import { pageMarkdown, stockMarkdown } from '@/lib/markdown.ts';
import { cached } from '@/lib/respond.ts';
import { getStock } from '@/lib/stock.ts';

export async function GET(req: Request) {
  const { ok, vehicles } = await getStock();
  if (!ok) return cached(req, 'Bestand derzeit nicht abrufbar.\n', 'text/plain; charset=utf-8', { status: 503 });
  const parts = [stockMarkdown(vehicles), ...['/service', '/fahrzeugankauf', '/haeufige-fragen'].map((p) => pageMarkdown(p, vehicles)!)];
  return cached(req, parts.join('\n---\n\n'), 'text/plain; charset=utf-8', { headers: { 'x-robots-tag': 'noindex' } });
}
