/**
 * Suche und Filter, rein regelbasiert. Dieselbe Logik bedient die Fahrzeugseite,
 * /api/fahrzeuge, /.well-known/search und die WebMCP-Werkzeuge.
 */
import { formatKm, formatPrice, type FuelKey, type GearboxKey, type Vehicle } from './vehicle.ts';

export type Sort = 'neu' | 'preis' | 'preis-ab' | 'km' | 'baujahr';
export type Filters = {
  marke?: string; modell?: string; preis_von?: number; preis_bis?: number; km_bis?: number;
  ez_ab?: number; ps_ab?: number; kraftstoff?: FuelKey; getriebe?: GearboxKey; sort?: Sort;
};
export const SORTS: Record<Sort, string> = {
  neu: 'Neueste zuerst', preis: 'Preis aufsteigend', 'preis-ab': 'Preis absteigend', km: 'Wenigste Kilometer', baujahr: 'Neuestes Baujahr',
};
export const FUELS: Record<FuelKey, string> = { benzin: 'Benzin', diesel: 'Diesel', hybrid: 'Hybrid', elektro: 'Elektro', gas: 'Gas' };
export const GEARBOXES: Record<GearboxKey, string> = { automatik: 'Automatik', schaltgetriebe: 'Schaltgetriebe' };

const NUMERIC = ['preis_von', 'preis_bis', 'km_bis', 'ez_ab', 'ps_ab'] as const;
type Params = Record<string, string | string[] | undefined>;

/** Liest URL-Parameter. Ungültiges wird ignoriert, nie durchgereicht. */
export function parseParams(params: Params, vehicles: Vehicle[]): { filters: Filters; q: string; ignored: string[] } {
  const get = (k: string) => { const v = params[k]; return (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 120) || undefined; };
  const q = get('q') ?? '';
  const { filters, ignored } = parseText(q, vehicles);
  for (const k of NUMERIC) { const n = Number(get(k)?.replace(/\./g, '')); if (Number.isFinite(n) && n > 0) filters[k] = n; }
  const marke = get('marke'); if (marke) filters.marke = marke;
  const modell = get('modell'); if (modell) filters.modell = modell;
  const f = get('kraftstoff'); if (f && f in FUELS) filters.kraftstoff = f as FuelKey;
  const g = get('getriebe'); if (g && g in GEARBOXES) filters.getriebe = g as GearboxKey;
  const s = get('sort'); if (s && s in SORTS) filters.sort = s as Sort;
  return { filters, q, ignored };
}

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ALIASES: Record<string, string> = { mercedes: 'Mercedes-Benz', benz: 'Mercedes-Benz', vw: 'Volkswagen', volkswagen: 'Volkswagen', skoda: 'Škoda', chevy: 'Chevrolet' };
/** Bekannte Marken, damit „Audi“ auch dann als Marke zählt, wenn gerade kein Audi im Bestand ist. */
const BRANDS = ['Abarth', 'Alfa Romeo', 'Audi', 'BMW', 'BYD', 'Chevrolet', 'Citroën', 'Cupra', 'Dacia', 'Fiat', 'Ford', 'Honda', 'Hyundai', 'Jaguar', 'Jeep', 'Kia', 'Land Rover', 'Lexus', 'Mazda', 'Mercedes-Benz', 'MG', 'Mini', 'Mitsubishi', 'Nissan', 'Opel', 'Peugeot', 'Porsche', 'Renault', 'Seat', 'Skoda', 'Smart', 'Subaru', 'Suzuki', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo'];
const STOP = new Set(('ich suche einen eine ein einem einer auto autos wagen fahrzeug fahrzeuge gebrauchtwagen pkw bitte mit und oder der die das den dem von zu im in auf fur sind ist gibt es gerade aktuell verfugbar verfugbare haben hat habt sie ihr welche welcher welches was wie wo kann bei smaya autosmaya bietet kosten kostet weniger als mehr mindestens maximal hochstens bis unter ab uber km kilometer euro eur ps kw baujahr erstzulassung ez zwischen dortmund alle zeige mir einige angebote angebot gunstig kaufen mochte will gern gerne nach').split(' '));

const amount = (num: string, unit = '') => {
  const n = Number(num.replace(/[.\s](?=\d{3}\b)/g, '').replace(',', '.'));
  return Math.round(/^(k|tsd|tausend)/i.test(unit) ? n * 1000 : n);
};

/** „Automatik-Benziner bis 12.000 Euro mit weniger als 150.000 Kilometern“ → Filter. Nicht Verstandenes kommt in `ignored`. */
export function parseText(input: string, vehicles: Vehicle[] = []): { filters: Filters; ignored: string[] } {
  const filters: Filters = {};
  let rest = ` ${fold(input).replace(/ß/g, 'ss').replace(/[?!;:"„“()]/g, ' ').replace(/-(?=[a-z]{3})/g, ' ')} `;
  const take = (re: RegExp, fn: (m: RegExpMatchArray) => void) => { const m = rest.match(re); if (m) { fn(m); rest = rest.replace(m[0], ' '); } };
  const NUM = '(\\d{1,3}(?:[. ]\\d{3})+|\\d+(?:,\\d+)?)\\s*(k|tsd\\.?|tausend)?';
  const LESS = '(?:bis(?: zu)?|unter|max\\.?|maximal|hochstens|weniger als|nicht mehr als)';
  const MORE = '(?:ab|uber|mindestens|min\\.?|mehr als|von)';

  take(new RegExp(`${LESS}\\s*${NUM}\\s*(?:km|kilometern?)\\b`), (m) => { filters.km_bis = amount(m[1], m[2]); });
  take(new RegExp(`${MORE}\\s*${NUM}\\s*ps\\b`), (m) => { filters.ps_ab = amount(m[1]); });
  take(new RegExp(`(?:zwischen|von)\\s*${NUM}\\s*(?:€|euro?)?\\s*(?:und|bis|-)\\s*${NUM}\\s*(?:€|euro?\\b)`), (m) => { filters.preis_von = amount(m[1], m[2] ?? m[4]); filters.preis_bis = amount(m[3], m[4]); });
  take(/(?:baujahr|erstzulassung|ez|bj\.?)\s*(?:ab|seit)?\s*((?:19|20)\d{2})\b|\bab\s*((?:19|20)\d{2})\b(?!\s*(?:€|euro?|km|ps))/, (m) => { filters.ez_ab = Number(m[1] ?? m[2]); });
  take(new RegExp(`${LESS}\\s*${NUM}\\s*(?:€|euro?\\b)?`), (m) => { filters.preis_bis = amount(m[1], m[2]); });
  take(new RegExp(`${MORE}\\s*${NUM}\\s*(?:€|euro?\\b)`), (m) => { filters.preis_von = amount(m[1], m[2]); });
  take(/\bautomatik\w*|\bautomatic\b/, () => { filters.getriebe = 'automatik'; });
  take(/\bschaltgetriebe\b|\bschalter\b|\bhandschaltung\b|\bmanuell\w*/, () => { filters.getriebe = 'schaltgetriebe'; });
  take(/\bplug\s?in\w*(?:\s?hybrid)?|\bhybrid\w*/, () => { filters.kraftstoff = 'hybrid'; });
  take(/\belektro\w*|\be\s?autos?\b/, () => { filters.kraftstoff = 'elektro'; });
  take(/\bdiesel\w*/, () => { filters.kraftstoff = 'diesel'; });
  take(/\bbenzin\w*/, () => { filters.kraftstoff = 'benzin'; });
  take(/\bgunstigste\w*|\bbilligste\w*/, () => { filters.sort = 'preis'; });

  const stockBrands = [...new Set(vehicles.map((v) => v.brand))];
  for (const b of [...stockBrands, ...BRANDS].sort((a, c) => c.length - a.length)) {
    const key = fold(b).replace(/-/g, ' ');
    if (!filters.marke && rest.includes(` ${key} `)) { filters.marke = b; rest = rest.replace(` ${key} `, ' '); }
  }
  for (const [alias, b] of Object.entries(ALIASES)) {
    if (rest.includes(` ${alias} `)) { filters.marke ??= stockBrands.find((x) => fold(x) === fold(b)) ?? b; rest = rest.replace(` ${alias} `, ' '); }
  }

  const words = rest.split(/[\s,]+/).map((w) => w.replace(/\.$/, '')).filter((w) => w.length > 1 && !STOP.has(w));
  const haystack = vehicles.map((v) => ` ${fold(v.model)} `);
  const model = words.filter((w) => haystack.some((h) => h.split(/[\s/-]+/).some((t) => t.startsWith(w) && (w.length > 2 || t === w))));
  if (model.length) filters.modell = model.join(' ');
  return { filters, ignored: words.filter((w) => !model.includes(w)) };
}

export function applyFilters(vehicles: Vehicle[], f: Filters): Vehicle[] {
  const model = f.modell ? fold(f.modell).split(/\s+/) : [];
  const hit = vehicles.filter((v) =>
    v.status === 'available' &&
    (!f.marke || fold(v.brand) === fold(f.marke)) && model.every((w) => fold(v.model).includes(w)) &&
    (!f.preis_von || v.price >= f.preis_von) && (!f.preis_bis || v.price <= f.preis_bis) &&
    (!f.km_bis || v.mileage <= f.km_bis) && (!f.ez_ab || v.year >= f.ez_ab) &&
    (!f.ps_ab || (v.ps ?? 0) >= f.ps_ab) &&
    (!f.kraftstoff || v.fuelKey === f.kraftstoff) && (!f.getriebe || v.gearboxKey === f.getriebe));
  const by: Record<Sort, (a: Vehicle, b: Vehicle) => number> = {
    neu: (a, b) => b.createdAt.localeCompare(a.createdAt), preis: (a, b) => a.price - b.price, 'preis-ab': (a, b) => b.price - a.price,
    km: (a, b) => a.mileage - b.mileage, baujahr: (a, b) => b.year - a.year,
  };
  return hit.sort(by[f.sort ?? 'neu']);
}

export const FILTER_KEYS = ['marke', 'modell', 'preis_von', 'preis_bis', 'km_bis', 'ez_ab', 'ps_ab', 'kraftstoff', 'getriebe'] as const;
export function describeFilters(f: Filters): { key: (typeof FILTER_KEYS)[number]; label: string }[] {
  const label: Record<(typeof FILTER_KEYS)[number], string | undefined> = {
    marke: f.marke, modell: f.modell && `Modell ${f.modell}`,
    preis_von: f.preis_von && `ab ${formatPrice(f.preis_von)}`, preis_bis: f.preis_bis && `bis ${formatPrice(f.preis_bis)}`,
    km_bis: f.km_bis && `bis ${formatKm(f.km_bis)}`, ez_ab: f.ez_ab && `ab Baujahr ${f.ez_ab}`, ps_ab: f.ps_ab && `ab ${f.ps_ab} PS`,
    kraftstoff: f.kraftstoff && FUELS[f.kraftstoff], getriebe: f.getriebe && GEARBOXES[f.getriebe],
  } as Record<(typeof FILTER_KEYS)[number], string | undefined>;
  return FILTER_KEYS.filter((k) => label[k]).map((k) => ({ key: k, label: label[k]! }));
}
export function toQuery(f: Filters, without?: string): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v !== undefined && k !== without && !(k === 'sort' && v === 'neu')) p.set(k, String(v));
  const s = p.toString(); return s ? `?${s}` : '';
}
