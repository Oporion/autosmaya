import type { NextRequest } from 'next/server';
import { outageMarkdown, pageMarkdown, stockMarkdown, vehicleMarkdown } from '@/lib/markdown.ts';
import { hasMarkdown } from '@/lib/negotiate.ts';
import { markdown } from '@/lib/respond.ts';
import { parseParams, toQuery } from '@/lib/search.ts';
import { getStock } from '@/lib/stock.ts';
import { idFromSlug } from '@/lib/vehicle.ts';

/** Ziel der Umschreibung in proxy.ts. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const path = `/${((await params).path ?? []).join('/')}`;
  const missing = () => markdown(req, `# Nicht gefunden\n\nDiese Seite gibt es nicht. Übersicht: /llms.txt\n`, '/', 404);
  if (!hasMarkdown(path)) return missing();
  const stock = await getStock();
  const needsStock = path === '/' || path.startsWith('/fahrzeuge');
  if (needsStock && !stock.ok) return markdown(req, outageMarkdown(), path, 503);

  if (path === '/fahrzeuge') {
    const { filters } = parseParams(Object.fromEntries(req.nextUrl.searchParams), stock.vehicles);
    return markdown(req, stockMarkdown(stock.vehicles, filters, toQuery(filters)), path);
  }
  if (path.startsWith('/fahrzeuge/')) {
    const short = idFromSlug(path); const v = short && stock.vehicles.find((x) => x.id.startsWith(short));
    return v ? markdown(req, vehicleMarkdown(v, stock.vehicles), v.path) : missing();
  }
  const body = pageMarkdown(path, stock.vehicles);
  return body ? markdown(req, body, path) : missing();
}
