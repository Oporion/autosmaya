import { publicVehicle } from '@/lib/public-api.ts';
import { cached, CORS } from '@/lib/respond.ts';
import { getStock } from '@/lib/stock.ts';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const { ok, vehicles } = await getStock();
  const json = (body: unknown, status = 200) => cached(req, JSON.stringify(body), 'application/json; charset=utf-8', { status, headers: CORS });
  if (!ok) return json({ error: 'Bestand nicht abrufbar' }, 503);
  const v = /^[0-9a-f]{8}$/.test(id) ? vehicles.find((x) => x.id.startsWith(id)) : undefined;
  return v ? json(publicVehicle(v)) : json({ error: 'Fahrzeug unbekannt' }, 404);
}
