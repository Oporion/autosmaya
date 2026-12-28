import 'server-only';
import { cache } from 'react';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './env.ts';
import { idFromSlug, PUBLIC_COLUMNS, toVehicle, type RawCar, type Vehicle } from './vehicle.ts';

export const STOCK_TAG = 'fahrzeuge';
export type Stock = { ok: boolean; vehicles: Vehicle[] };

/**
 * Bestand aus Supabase, höchstens 5 Minuten alt; Speichern im Verwaltungsbereich leert den Cache sofort.
 * Fällt die Datenbank aus, liefert `ok: false` – Seiten zeigen dann einen ehrlichen Hinweis statt „0 Fahrzeuge“.
 */
export const getStock = cache(async (): Promise<Stock> => {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/cars?select=${PUBLIC_COLUMNS}&order=created_at.desc`, {
      headers: { apikey: SUPABASE_ANON_KEY, authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      next: { revalidate: 300, tags: [STOCK_TAG] },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Supabase antwortet mit ${res.status}`);
    const rows = (await res.json()) as RawCar[];
    return { ok: true, vehicles: rows.filter((r) => r.id && r.brand && r.model && r.price > 0).map(toVehicle) };
  } catch (error) {
    console.error('[bestand] nicht abrufbar:', error instanceof Error ? error.message : error);
    return { ok: false, vehicles: [] };
  }
});

export const available = (s: Stock) => s.vehicles.filter((v) => v.status === 'available');

export async function findBySlug(slug: string): Promise<Vehicle | undefined> {
  const short = idFromSlug(slug); if (!short) return undefined;
  const { ok, vehicles } = await getStock();
  // Bei einem Ausfall nie 404 melden: Suchmaschinen würden gültige Fahrzeuge entfernen.
  if (!ok) throw new Error('Fahrzeugbestand derzeit nicht abrufbar');
  return vehicles.find((v) => v.id.startsWith(short));
}

/**
 * Für zwischengespeicherte Seiten: Bei einem Ausfall im Betrieb wird abgebrochen, Next.js zeigt dann die letzte
 * gute Fassung weiter. Nur beim Bauen ist ein Ausfall erlaubt, damit ein Deployment nicht daran scheitert.
 */
export async function getStockForStaticPage(): Promise<Stock> {
  const stock = await getStock();
  if (!stock.ok && process.env.NEXT_PHASE !== 'phase-production-build') throw new Error('Fahrzeugbestand derzeit nicht abrufbar');
  return stock;
}
