import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { cutoutOf, cutouts } from '../../lib/freisteller.ts';

test('jeder Freisteller hat genau eine Datei, unbekannte Fahrzeuge keinen', () => {
  assert.deepEqual(readdirSync('public/autos').sort(), Object.keys(cutouts).map((k) => `${k}.webp`).sort());
  assert.equal(cutoutOf('a1f0c3d2-1111-4a00-8000-000000000001'), undefined); assert.equal(cutoutOf('__proto__'), undefined);
  assert.equal(cutoutOf('918c9cdb-0000')?.src, '/autos/918c9cdb.webp');
});
