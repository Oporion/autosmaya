/** Wandelt eine Zeile der Tabelle `cars` in das öffentliche Fahrzeugmodell um. Erfindet nichts: fehlt ein Wert, fehlt er auch hier. */

export type RawCar = {
  id: string; brand: string; model: string; year: number; price: number; mileage: number;
  images: string[] | null; description: string | null; specs: unknown; condition: unknown;
  features: string[] | string | null; additionalfeatures: string[] | string | null;
  status: 'available' | 'sold'; created_at: string; updated_at: string | null;
};
/** Nur diese Spalten verlassen die Datenbank. Neue interne Spalten (z. B. Einkaufspreis) werden so nie veröffentlicht. */
export const PUBLIC_COLUMNS =
  'id,brand,model,year,price,mileage,images,description,specs,condition,features,additionalfeatures,status,created_at,updated_at';

export type Fact = { label: string; value: string };
export type Vehicle = {
  id: string; slug: string; path: string; brand: string; model: string; title: string;
  year: number; price: number; mileage: number;
  fuel?: string; fuelKey?: FuelKey; gearbox?: string; gearboxKey?: GearboxKey;
  kw?: number; ps?: number; color?: string; taxNote: string;
  images: string[]; description: string; features: string[];
  facts: Fact[]; condition: Fact[]; defects: string[]; damaged: boolean;
  status: 'available' | 'sold'; createdAt: string; updatedAt: string;
};
export type FuelKey = 'benzin' | 'diesel' | 'hybrid' | 'elektro' | 'gas';
export type GearboxKey = 'automatik' | 'schaltgetriebe';

const nf = new Intl.NumberFormat('de-DE');
export const formatPrice = (n: number) => `${nf.format(n)} €`;
export const formatKm = (n: number) => `${nf.format(n)} km`;
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' }).format(new Date(iso));

export const slugify = (s: string) =>
  s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Kurz-ID am Ende des Slugs; der sprechende Teil darf sich ändern. */
export const idFromSlug = (slug: string) => slug.match(/(?:^|-)([0-9a-f]{8})$/)?.[1];

const record = (value: unknown): Record<string, unknown> => {
  if (typeof value === 'string') { try { return record(JSON.parse(value)); } catch { return {}; } }
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
};
const text = (v: unknown) => {
  const s = typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '';
  return s && !/^(-+|0|null|undefined|n\/a)( |$)/i.test(s) ? s : undefined;
};
const list = (v: string[] | string | null) => (Array.isArray(v) ? v : (v ?? '').split(',')).map((s) => String(s).trim()).filter(Boolean);
/** Der Import trennt an jedem Komma. Hier wächst wieder zusammen, was zusammengehört: „Radio (MP3“ + „AUX-IN)“, „Spiegel“ + „links“, „Motor 1“ + „2 Ltr.“ */
const rejoin = (parts: string[]) => parts.reduce<string[]>((out, s) => {
  const last = out[out.length - 1]; const i = out.length - 1;
  if (last && /(^|\s)\d$/.test(last) && /^\d+ (Ltr|l|Zoll)\b/.test(s)) out[i] = `${last},${s}`;
  else if (last && last.length < 160 && (last.split('(').length > last.split(')').length || /^[a-zäöüß]+$/.test(s))) out[i] = `${last}, ${s}`;
  else out.push(s);
  return out;
}, []);
const ENTITIES: Record<string, string> = { '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&#39;': "'", '&nbsp;': ' ' };
/** Inseratstext ohne die Zeilen, die schon in der Ausstattung stehen, und ohne dann leere Überschriften. */
const ownText = (text: string, features: string[]) => {
  const plain = (l: string) => l.replace(/^[-•*\s]+/, '').trim().toLowerCase(); const known = new Set(features.map(plain));
  const lines = text.replace(/&(quot|amp|lt|gt|#39|nbsp);/g, (e) => ENTITIES[e]).replace(/\*\*/g, '').split('\n').filter((l) => !l.trim() || !known.has(plain(l)));
  return lines.filter((l, i) => !/^[^-]{1,40}:$/.test(l.trim()) || (lines.slice(i + 1).find((x) => x.trim()) ?? ':').trim().slice(-1) !== ':').join('\n').replace(/\n{3,}/g, '\n\n').trim();
};

const fuelKey = (s?: string): FuelKey | undefined =>
  !s ? undefined : /hybrid/i.test(s) ? 'hybrid' : /elektr|electric/i.test(s) ? 'elektro' : /diesel/i.test(s) ? 'diesel'
    : /benzin|petrol|super/i.test(s) ? 'benzin' : /gas|lpg|cng/i.test(s) ? 'gas' : undefined;
const gearboxKey = (s?: string): GearboxKey | undefined =>
  !s ? undefined : /auto|tronic|dsg|pdk|dkg|cvt/i.test(s) ? 'automatik' : /schalt|manuell|manual/i.test(s) ? 'schaltgetriebe' : undefined;

/** Rohwerte, die der mobile.de-Import unübersetzt speichert. */
const RAW: Record<string, string> = {
  ESTATECAR: 'Kombi', LIMOUSINE: 'Limousine', SMALLCAR: 'Kleinwagen', OFFROAD: 'SUV / Geländewagen', VAN: 'Van / Kleinbus', CABRIO: 'Cabrio / Roadster', SPORTSCAR: 'Sportwagen / Coupé',
  REAR_VIEW_CAM: 'Rückfahrkamera', BEIGE: 'Beige', BROWN: 'Braun', GOLD: 'Gold', PURPLE: 'Violett', PURPLE_METALLIC: 'Violett',
  'FRONT AIRBAGS': 'Front', 'FRONT AND SIDE AIRBAGS': 'Front und Seite', 'FRONT AND SIDE AND MORE AIRBAGS': 'Front, Seite und weitere', 'DRIVER AIRBAG': 'Fahrer',
};
/** Unbekannte Rohwerte wie OTHER_INTERIOR_TYPE sagen Kunden nichts und entfallen. */
const translate = (s?: string) => (s && !/^[A-Z0-9]+(_[A-Z0-9]+)+$/.test(RAW[s.toUpperCase()] ?? s) ? RAW[s.toUpperCase()] ?? s : undefined);
const translateList = (s?: string) => s?.split(',').map((x) => translate(x.trim())).filter(Boolean).join(', ') || undefined;
/** Der Import schreibt Marken groß. BMW, VW und SEAT schreiben sich selbst so. */
const BRANDS: Record<string, string> = { SKODA: 'Škoda', 'MERCEDES-BENZ': 'Mercedes-Benz', CITROEN: 'Citroën', 'ALFA ROMEO': 'Alfa Romeo', 'LAND ROVER': 'Land Rover' };
const brandName = (s: string) => { const b = s.trim(); return BRANDS[b.toUpperCase()] ?? (b === b.toUpperCase() && b.length > 4 || b === 'AUDI' || b === 'FORD' || b === 'OPEL' || b === 'FIAT' ? b[0] + b.slice(1).toLowerCase() : b); };

const parsePower = (s?: string) => {
  const kw = s?.match(/([\d.,]+)\s*kW/i)?.[1]; const ps = s?.match(/([\d.,]+)\s*PS/i)?.[1];
  const n = (x?: string) => (x ? Math.round(Number(x.replace(',', '.'))) || undefined : undefined);
  const k = n(kw) ?? (n(ps) ? Math.round(n(ps)! / 1.35962) : undefined);
  return { kw: k, ps: n(ps) ?? (k ? Math.round(k * 1.35962) : undefined) };
};

const TAX: Record<string, string> = {
  differenz: 'Differenzbesteuert nach § 25a UStG, MwSt. nicht ausweisbar',
  regel: 'Preis enthält 19 % MwSt., MwSt. ausweisbar',
};

export function toVehicle(raw: RawCar): Vehicle {
  const specs = record(raw.specs); const cond = record(raw.condition);
  const s = (k: string) => text(specs[k]);
  const fuel = s('fuelType'); const gearbox = s('transmission'); const { kw, ps } = parsePower(s('power'));
  const brand = brandName(raw.brand);
  const title = `${brand} ${raw.model}`.replace(/\s+/g, ' ').trim();
  const slug = `${slugify(`${title} ${raw.year}`)}-${raw.id.slice(0, 8)}`;
  const damaged = cond.accident === true || /^(ja|true|yes)$/i.test(String(cond.accident ?? ''));
  const owners = Number(cond.previousOwners) || 0;
  const engine = s('engine'); const rawFeatures = [...list(raw.additionalfeatures), ...list(raw.features)];
  const inspection = s('inspection');
  const facts = (rows: [string, string | undefined | false][]) =>
    rows.filter((r): r is [string, string] => Boolean(r[1])).map(([label, value]) => ({ label, value }));

  return {
    id: raw.id, slug, path: `/fahrzeuge/${slug}`, brand, model: raw.model.trim(), title,
    year: raw.year, price: raw.price, mileage: raw.mileage,
    fuel, fuelKey: fuelKey(fuel), gearbox, gearboxKey: gearboxKey(gearbox), kw, ps, color: translate(s('color')),
    taxNote: TAX[String(specs.taxation ?? '')] ?? 'Ob MwSt. ausweisbar ist, sagen wir Ihnen auf Anfrage',
    images: (raw.images ?? []).filter((u) => /^https?:\/\//.test(u)),
    description: ownText(raw.description ?? '', rawFeatures),
    features: [...new Set(rejoin(rawFeatures))],
    facts: facts([
      ['Erstzulassung', String(raw.year)], ['Kilometerstand', formatKm(raw.mileage)],
      ['Leistung', kw ? `${kw} kW (${ps} PS)` : s('power')], ['Kraftstoff', fuel], ['Getriebe', gearbox],
      ['Hubraum', s('hubraum')], ['Motor', engine !== fuel && engine], ['Zylinder', s('cylinders')], ['Antrieb', s('driveType') ?? s('drive')],
      ['Fahrzeugtyp', translate(s('category'))], ['Türen', s('doors')], ['Sitzplätze', s('seats')],
      ['Farbe', translate(s('color'))], ['Innenausstattung', translate(s('interiorColor'))],
      ['Klimatisierung', s('airConditioning')], ['Einparkhilfe', translateList(s('parkingAssist'))], ['Airbags', translate(s('airbags'))],
      ['Schadstoffklasse', s('emissionClass')], ['Umweltplakette', s('environmentBadge')],
      ['Verbrauch kombiniert', s('consumption')], ['CO₂-Emissionen', s('emissions')],
      ['Anhängelast', s('trailerLoad')], ['Tankvolumen', s('tankVolume')],
    ]),
    condition: facts([
      ['Zustand', text(cond.type)],
      ['Unfall', damaged ? 'Unfallfahrzeug' : undefined],
      ['Vorbesitzer', owners > 0 && String(owners)],
      ['Hauptuntersuchung', inspection && (/^neu$/i.test(inspection) ? 'Neu, laut Inserat' : `gültig bis ${inspection}`)],
      ['Serviceheft', cond.serviceHistory === true && 'Scheckheftgepflegt laut Fahrzeugdaten'],
      ['Garantie', cond.warranty === true && 'Vorhanden. Umfang und Bedingungen nennen wir auf Anfrage'],
      ['Außen', text(cond.exterior)], ['Innen', text(cond.interior)], ['Technik', text(cond.technique)], ['Reifen', text(cond.tires)],
    ]),
    defects: typeof cond.defects === 'string' ? cond.defects.split('\n').map((d) => d.replace(/^[-•*]\s*/, '').trim()).filter(Boolean) : [],
    damaged, status: raw.status, createdAt: raw.created_at, updatedAt: raw.updated_at ?? raw.created_at,
  };
}

/** Feste Reihenfolge auf jeder Fahrzeugkarte. */
export const keyFacts = (v: Vehicle) =>
  [String(v.year), formatKm(v.mileage), v.fuel, v.gearbox, v.ps ? `${v.ps} PS` : undefined].filter((x): x is string => Boolean(x));

/** Der Bestand in einem Satz, aus echten Daten gerechnet. Für Besucher, Suchmaschinen und KI-Antworten. */
export function stockSummary(cars: Vehicle[]): string {
  if (!cars.length) return 'Zurzeit ist kein Fahrzeug eingestellt.';
  const prices = cars.map((v) => v.price); const [lo, hi] = [Math.min(...prices), Math.max(...prices)];
  return cars.length === 1 ? `1 Gebrauchtwagen ist gerade verfügbar, für ${formatPrice(lo)}.`
    : `${cars.length} Gebrauchtwagen sind gerade verfügbar, ${lo === hi ? `für je ${formatPrice(lo)}` : `von ${formatPrice(lo)} bis ${formatPrice(hi)}`}.`;
}
/** Ein Fahrzeug in einem Satz. */
export const carSentence = (v: Vehicle, place: string): string =>
  `${v.title}, Erstzulassung ${v.year}, ${formatKm(v.mileage)}${v.fuel ? `, ${v.fuel}` : ''}${v.gearbox ? `, ${v.gearbox}` : ''}${v.ps ? `, ${v.kw} kW (${v.ps} PS)` : ''}: ${v.status === 'sold' ? 'nicht mehr verfügbar' : `für ${formatPrice(v.price)} bei ${place}`}.`;

const DAY = 86_400_000;
export const isNew = (v: Vehicle, now = Date.now()) => v.status === 'available' && now - Date.parse(v.createdAt) < 7 * DAY;
/** Fahrzeuge, die offline sind (Status „sold“), bleiben erreichbar, verschwinden nach 30 Tagen aber aus dem Suchindex. */
export const isIndexable = (v: Vehicle, now = Date.now()) => v.status === 'available' || now - Date.parse(v.updatedAt) < 30 * DAY;

export function similarTo(v: Vehicle, all: Vehicle[], n = 4) {
  const score = (o: Vehicle) =>
    (o.brand === v.brand ? 2 : 0) + (o.fuelKey === v.fuelKey ? 0.5 : 0) + (o.gearboxKey === v.gearboxKey ? 0.5 : 0) - 3 * Math.abs(Math.log(o.price / v.price));
  return all.filter((o) => o.id !== v.id && o.status === 'available').sort((a, b) => score(b) - score(a)).slice(0, n);
}
