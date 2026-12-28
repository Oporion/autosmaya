import type { NextRequest } from 'next/server';
import { publicVehicle } from '@/lib/public-api.ts';
import { cached, CORS } from '@/lib/respond.ts';
import { applyFilters, parseParams } from '@/lib/search.ts';
import { getStock } from '@/lib/stock.ts';

export async function GET(req: NextRequest) {
  const { ok, vehicles } = await getStock();
  if (!ok) return cached(req, '{"error":"Bestand nicht abrufbar"}', 'application/json', { status: 503, headers: CORS });
  const { filters, ignored } = parseParams(Object.fromEntries(req.nextUrl.searchParams), vehicles);
  const hits = applyFilters(vehicles, filters);
  return cached(req, JSON.stringify({ total: hits.length, filters, ignored, vehicles: hits.slice(0, 100).map(publicVehicle) }), 'application/json; charset=utf-8', { headers: CORS });
}
