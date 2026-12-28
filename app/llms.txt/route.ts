import { llmsTxt } from '@/lib/markdown.ts';
import { cached } from '@/lib/respond.ts';
import { getStock } from '@/lib/stock.ts';

export async function GET(req: Request) {
  const { ok, vehicles } = await getStock();
  return cached(req, llmsTxt(vehicles, ok), 'text/plain; charset=utf-8', { headers: { 'x-robots-tag': 'noindex' } });
}
