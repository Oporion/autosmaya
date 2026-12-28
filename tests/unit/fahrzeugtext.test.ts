import assert from 'node:assert/strict';
import { test } from 'node:test';
import { carSentence, stockSummary, type Vehicle } from '../../lib/vehicle.ts';

const car = (price: number, more = {}) => ({ title: 'VW Golf', year: 2016, mileage: 176000, price, status: 'available', ...more }) as Vehicle;
test('Bestand in einem Satz: keiner, einer, mehrere, gleicher Preis', () => {
  assert.match(stockSummary([]), /kein Fahrzeug/); assert.match(stockSummary([car(7499)]), /^1 Gebrauchtwagen ist .*7\.499/);
  assert.match(stockSummary([car(25499), car(7499)]), /^2 Gebrauchtwagen .*von 7\.499 € bis 25\.499 €\.$/); assert.match(stockSummary([car(5000), car(5000)]), /für je 5\.000/);
});
test('Fahrzeugsatz nennt nur vorhandene Angaben und keinen Preis bei verkauft', () => {
  const s = carSentence(car(7499), 'Autosmaya in Dortmund'); assert.doesNotMatch(s, /undefined|kW/); assert.match(s, /7\.499 € bei Autosmaya in Dortmund\.$/);
  const sold = carSentence(car(7499, { status: 'sold', kw: 81, ps: 110 }), 'x'); assert.match(sold, /81 kW \(110 PS\): nicht mehr verfügbar\.$/); assert.doesNotMatch(sold, /7\.499/);
});
