import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cars } from '../fixtures/cars.mjs';
import { toVehicle, idFromSlug, similarTo, isIndexable, type RawCar } from '../../lib/vehicle.ts';
import { applyFilters, parseParams, parseText, toQuery } from '../../lib/search.ts';

const all = (cars as RawCar[]).map(toVehicle);
const parse = (s: string) => parseText(s, all);

test('Beispielsatz aus dem Briefing', () => {
  const { filters, ignored } = parse('Ich suche einen zuverlässigen Automatik-Benziner bis 12.000 Euro mit weniger als 150.000 Kilometern.');
  assert.deepEqual(filters, { getriebe: 'automatik', kraftstoff: 'benzin', preis_bis: 12000, km_bis: 150000 });
  assert.deepEqual(ignored, ['zuverlassigen']);
});

for (const [input, expected] of Object.entries({
  'Welche Fahrzeuge unter 10.000 Euro sind verfügbar?': { preis_bis: 10000 },
  'Welche Automatikfahrzeuge bietet SMAYA an?': { getriebe: 'automatik' },
  'Welche Mercedes-Fahrzeuge sind aktuell verfügbar?': { marke: 'Mercedes-Benz' },
  'Welche Diesel-Fahrzeuge kosten weniger als 15.000 Euro?': { kraftstoff: 'diesel', preis_bis: 15000 },
  'bmw 320d': { marke: 'BMW', modell: '320d' },
  'VW ab Baujahr 2012 bis 15 tausend euro': { marke: 'Volkswagen', ez_ab: 2012, preis_bis: 15000 },
  'zwischen 8.000 und 12.000 Euro': { preis_von: 8000, preis_bis: 12000 },
  'mindestens 200 PS': { ps_ab: 200 },
  'Audi': { marke: 'Audi' },
  'Diesel ab 2010': { kraftstoff: 'diesel', ez_ab: 2010 },
  'Elektroauto': { kraftstoff: 'elektro' },
  '': {},
})) test(`Suchtext: ${input || '(leer)'}`, () => assert.deepEqual(parse(input).filters, expected));

test('Filter liefern nur verfügbare, passende Fahrzeuge', () => {
  const hits = applyFilters(all, { marke: 'BMW', kraftstoff: 'diesel', preis_bis: 9000 });
  assert.deepEqual(hits.map((v) => v.model), ['320d']);
  assert.equal(applyFilters(all, {}).length, 9);
});

test('URL-Parameter: Unsinn wird verworfen, Runde Hin und Zurück bleibt gleich', () => {
  const { filters } = parseParams({ preis_bis: '10.000', km_bis: '-5', kraftstoff: "x' or 1=1", sort: 'preis', marke: ['BMW', 'Audi'] }, all);
  assert.deepEqual(filters, { preis_bis: 10000, marke: 'BMW', sort: 'preis' });
  assert.equal(toQuery(filters), '?preis_bis=10000&marke=BMW&sort=preis');
});

test('Fahrzeugmodell erfindet nichts', () => {
  const corsa = all.find((v) => v.model === 'Corsa')!;
  assert.equal(corsa.fuel, undefined); assert.equal(corsa.ps, undefined);
  assert.deepEqual(corsa.condition, []); assert.equal(corsa.damaged, false);
  assert.ok(!JSON.stringify(all).toLowerCase().includes('unfallfrei'));
  const slk = all.find((v) => v.model === 'SLK 200')!;
  assert.equal(slk.ps, 184); assert.equal(slk.slug, 'mercedes-benz-slk-200-2016-b2e1d4c3');
  assert.equal(idFromSlug(slk.slug), 'b2e1d4c3');
  assert.equal(all.find((v) => v.brand === 'Citroën')!.slug.startsWith('citroen-ds3'), true);
  assert.equal(all.find((v) => v.model === '530d')!.damaged, true);
});

test('Mängel: eine Angabe pro Zeile, Aufzählungszeichen entfernt', () => {
  assert.deepEqual(toVehicle({ ...(cars[0] as RawCar), condition: { defects: '- Kratzer hinten\n\nFelge angeschlagen ' } }).defects, ['Kratzer hinten', 'Felge angeschlagen']);
  assert.deepEqual(all[0].defects, []);
});

test('Rohwerte aus dem mobile.de-Import werden übersetzt oder weggelassen', () => {
  const v = toVehicle({ ...(cars[0] as RawCar), brand: 'MERCEDES-BENZ', specs: { interiorColor: 'OTHER_INTERIOR_TYPE', parkingAssist: 'REAR_VIEW_CAM, Vorne', category: 'EstateCar' }, additionalfeatures: 'Tank: 66 Ltr. (größer, Volumen 1), ABS' as never, features: [] });
  const fact = (l: string) => v.facts.find((f) => f.label === l)?.value;
  assert.equal(v.brand, 'Mercedes-Benz'); assert.equal(fact('Innenausstattung'), undefined); assert.equal(fact('Einparkhilfe'), 'Rückfahrkamera, Vorne'); assert.equal(fact('Fahrzeugtyp'), 'Kombi');
  assert.deepEqual(v.features, ['Tank: 66 Ltr. (größer, Volumen 1)', 'ABS']);
  assert.deepEqual(toVehicle({ ...(cars[0] as RawCar), features: ['Radio (MP3', 'AUX-IN)', 'ABS'], additionalfeatures: [] }).features, ['Radio (MP3, AUX-IN)', 'ABS']);
  assert.deepEqual(['AUDI', 'SEAT', 'VW', 'SKODA', 'BMW'].map((brand) => toVehicle({ ...(cars[0] as RawCar), brand }).brand), ['Audi', 'SEAT', 'VW', 'Škoda', 'BMW']);
});

test('Inseratstext: Doppeltes entfällt, Eigenes bleibt', () => {
  const v = toVehicle({ ...(cars[0] as RawCar), additionalfeatures: ['ABS', 'Spiegel', 'links', 'Motor 1', '2 Ltr. TSI'], features: [], description: 'Sonderausstattung:\nABS\n- Spiegel\n- links\n\nWeitere Ausstattung:\n- Motor 1\n- 2 Ltr. TSI' });
  assert.deepEqual(v.features, ['ABS', 'Spiegel, links', 'Motor 1,2 Ltr. TSI']); assert.equal(v.description, '');
  assert.equal(toVehicle({ ...(cars[0] as RawCar), features: ['ABS'], additionalfeatures: [], description: '**Hinweis:**\n- ABS\n- Leisten mit &quot;Logo&quot;' }).description, 'Hinweis:\n- Leisten mit "Logo"');
});

test('Interne Spalten gelangen nicht ins öffentliche Modell', () => {
  const v = toVehicle({ ...(cars[0] as RawCar), purchase_price: 4711, internal_note: 'geheim' } as RawCar);
  assert.ok(!/4711|geheim/.test(JSON.stringify(v)));
});

test('Verkaufte Fahrzeuge: 30 Tage indexierbar, nie als ähnlich vorgeschlagen', () => {
  assert.equal(isIndexable(all.find((v) => v.model === '118i')!), true);
  assert.equal(isIndexable(all.find((v) => v.model === '116i')!), false);
  assert.ok(similarTo(all[0], all).every((v) => v.status === 'available' && v.id !== all[0].id));
});
