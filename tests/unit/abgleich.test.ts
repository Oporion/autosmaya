import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abgleichen, type Auto, type Ports } from '../../supabase/functions/bestand-abgleich/abgleich.ts';

const FOTO = (n: number) => `https://img.classistatic.de/api/v1/mo-prod/images/aa/aaaaaaaa-0000-4000-8000-${String(n).padStart(12, '0')}?rule=mo-1024.jpg`;
const ad = (id: number, more = {}) => ({ mobileAdId: id, make: 'VW', model: 'Golf', firstRegistration: '201603', mileage: 1000 * id, price: { consumerPriceGross: '11799.00' }, images: [{ xl: FOTO(id) }], power: 135, fuel: 'DIESEL', gearbox: 'AUTOMATIC_GEAR', ...more });
const auto = (id: string, more: Partial<Auto> = {}): Auto => ({ id, brand: 'VW', model: 'Golf', year: 2016, mileage: 5, status: 'available', images: [], mobile_ad_id: null, mobile_offline_at: null, ...more });

const welt = (ads: ReturnType<typeof ad>[], autos: Auto[], o: { liste?: number; get?: (id: string) => number } = {}) => {
  const log = { neu: [] as Record<string, unknown>[], geaendert: [] as [string, Record<string, unknown>][] };
  const ports: Ports = {
    liste: async () => ({ status: o.liste ?? 200, data: { ads, total: ads.length } }),
    inserat: async (id) => { const a = ads.find((x) => String(x.mobileAdId) === id); const status = o.get?.(id) ?? (a ? 200 : 404); return { status, data: status === 200 ? a : null }; },
    autos: async () => structuredClone(autos), anlegen: async (r) => { log.neu.push(r); return `n${log.neu.length}`; }, aendern: async (id, r) => { log.geaendert.push([id, r]); },
    fotoSichern: async (id, u) => { if (u.includes('0404')) throw new Error('404'); return `https://eigen/${id}/${u.slice(-20, -16)}`; }, jetzt: () => new Date('2027-01-01T10:00:00Z'),
  };
  return { ports, log };
};

test('Abgleich legt fehlende Inserate vollständig an und beim zweiten Lauf nicht noch einmal', async () => {
  const a = welt([ad(1), ad(2)], [auto('a', { mobile_ad_id: '1' })]); const e = await abgleichen(a.ports);
  assert.deepEqual(e.neu, ['VW Golf 2016']); assert.equal(a.log.neu[0].price, 11799); assert.equal(a.log.neu[0].mobile_ad_id, '2'); assert.equal(JSON.parse(a.log.neu[0].specs as string).fuelType, 'Diesel');
  assert.deepEqual(e.offline, []);
});
test('Abgleich erkennt alte Importe am Foto oder an den Daten statt sie doppelt anzulegen', async () => {
  const a = welt([ad(1), ad(2), ad(3)], [auto('a', { images: [FOTO(1)] }), auto('b', { mileage: 2000 }), auto('c', { images: [FOTO(3)], status: 'sold' })]); const e = await abgleichen(a.ports);
  assert.equal(e.verknuepft, 3); assert.equal(a.log.neu.length, 0); assert.ok(!a.log.geaendert.some(([, r]) => 'status' in r), 'von Hand verkauft bleibt verkauft');
});
test('Offline nur, wenn das Inserat wirklich gelöscht ist; Fotos und Zeile bleiben', async () => {
  const autos = [auto('weg', { mobile_ad_id: '8' }), auto('unklar', { mobile_ad_id: '9' }), auto('hand'), auto('wieder', { mobile_ad_id: '7', mobile_offline_at: '2026-01-01' }), auto('da', { mobile_ad_id: '1' })];
  const a = welt([ad(1)], autos, { get: (id) => (id === '9' ? 500 : id === '1' ? 200 : 404) }); const e = await abgleichen(a.ports);
  assert.deepEqual(a.log.geaendert, [['weg', { status: 'sold', mobile_offline_at: '2027-01-01T10:00:00.000Z' }]]); assert.equal(e.hinweise.length, 1); assert.deepEqual(e.ohne_inserat, ['VW Golf 2016']);
});
test('Wieder inseriert: nur zurück online, was der Abgleich selbst offline genommen hat', async () => {
  const a = welt([ad(1), ad(2)], [auto('a', { mobile_ad_id: '1', status: 'sold', mobile_offline_at: '2026-12-01' }), auto('b', { mobile_ad_id: '2', status: 'sold' })]); await abgleichen(a.ports);
  assert.deepEqual(a.log.geaendert, [['a', { status: 'available', mobile_offline_at: null }]]);
});
test('Fehler, leere Liste und Probelauf ändern nichts', async () => {
  for (const [ads, liste] of [[[ad(1)], 503], [[ad(1)], 401], [[], 200]] as const) { const a = welt([...ads], [auto('a', { mobile_ad_id: '8' })], { liste }); await assert.rejects(abgleichen(a.ports), /nichts geändert/); assert.deepEqual(a.log, { neu: [], geaendert: [] }); }
  const a = welt([ad(1)], [auto('a', { mobile_ad_id: '8', images: [FOTO(4)] })]); const e = await abgleichen(a.ports, { probe: true }); assert.equal(e.neu.length + e.offline.length, 2); assert.deepEqual(a.log, { neu: [], geaendert: [] });
});
test('Fotos werden gesichert, gelöschte behalten ihre Adresse, die Menge je Lauf ist begrenzt', async () => {
  const a = welt([ad(1)], [auto('v', { status: 'sold', images: [FOTO(11), FOTO(404), 'https://eigen/x'] }), auto('a', { mobile_ad_id: '1', images: [FOTO(21), FOTO(22)] })]); const e = await abgleichen(a.ports, { maxFotos: 2 });
  assert.equal(e.fotos_gesichert, 2); const [v, w] = a.log.geaendert.map(([, r]) => r.images as string[]);
  assert.match(v[0], /^https:\/\/eigen\/v\//); assert.equal(v[1], FOTO(404)); assert.equal(v[2], 'https://eigen/x'); assert.match(w[0], /eigen\/a/); assert.equal(w[1], FOTO(22));
});
test('Inserat ohne Fotos wartet und wird mit Namen gemeldet', async () => {
  const a = welt([ad(1), ad(2, { images: [] })], [auto('a', { mobile_ad_id: '1' })]); const e = await abgleichen(a.ports);
  assert.equal(a.log.neu.length, 0); assert.match(e.hinweise[0], /^VW Golf 2016: Im Inserat fehlt Fotos/);
});
