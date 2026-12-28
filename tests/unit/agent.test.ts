import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cars } from '../fixtures/cars.mjs';
import { toVehicle, type RawCar } from '../../lib/vehicle.ts';
import { answer, answerMarkdown } from '../../lib/agent-search.ts';
import { stockMarkdown, vehicleMarkdown } from '../../lib/markdown.ts';
import { prefersMarkdown, hasMarkdown, htmlPathOf } from '../../lib/negotiate.ts';
import { inquirySchema, toRow } from '../../lib/inquiry.ts';
import { sourceOf } from '../../lib/events.ts';

const all = (cars as RawCar[]).map(toVehicle);

test('Accept-Header nach q-Werten', () => {
  const yes = ['text/markdown', 'text/markdown, */*', 'text/markdown;q=1, text/html;q=0.7', 'text/markdown, text/html'];
  const no = [null, '*/*', 'text/html', 'text/html,application/xhtml+xml,*/*;q=0.8', 'text/html, text/markdown;q=0.5', 'text/markdown;q=0'];
  yes.forEach((a) => assert.equal(prefersMarkdown(a), true, a)); no.forEach((a) => assert.equal(prefersMarkdown(a), false, String(a)));
});
test('Markdown-Adressen', () => {
  assert.equal(htmlPathOf('/index.md'), '/'); assert.equal(htmlPathOf('/fahrzeuge/index.md'), '/fahrzeuge'); assert.equal(htmlPathOf('/kontakt.md'), '/kontakt');
  assert.ok(hasMarkdown('/fahrzeuge/bmw-320d-2012-e5b4a796')); assert.ok(!hasMarkdown('/admin')); assert.ok(!hasMarkdown('/merkliste'));
});
test('Fragen aus dem Briefing', () => {
  const a = (q: string) => answer(q, all);
  assert.equal(a('Welche Fahrzeuge unter 10.000 Euro sind verfügbar?').total, 4);
  assert.equal(a('Welche Diesel-Fahrzeuge kosten weniger als 15.000 Euro?').total, 2);
  assert.equal(a('Kann ich bei SMAYA mein Fahrzeug verkaufen?').answers[0].question, 'Kauft Autosmaya mein Auto an?');
  assert.equal(a('Wie kann ich einen Besichtigungstermin vereinbaren?').answers[0].question, 'Kann ich eine Probefahrt machen?');
  assert.match(a('Wo befindet sich das Unternehmen?').answers[0].answer, /Aplerbecker Straße 351/);
  assert.equal(a('Welche Audi habt ihr?').total, 0);
  assert.match(a('Kann ich ein Auto finanzieren?').answers[0].answer, /Finanzierung bieten wir nicht an/);
  assert.match(answerMarkdown(a('Verkaufen Sie Elefanten?')), /Kauft Autosmaya|keine Angabe/);
  assert.match(answerMarkdown(a('Wie hoch ist der Eiffelturm')), /keine Angabe/);
});
test('Markdown: Freitext kann keine Struktur einschleusen, verkaufte fehlen im Bestand', () => {
  const md = vehicleMarkdown(all.find((v) => v.model === 'Corsa')!, all);
  assert.ok(!md.includes('<script>')); assert.ok(!/^# Kein Titel/m.test(md));
  const list = stockMarkdown(all); assert.ok(!list.includes('118i')); assert.ok(list.includes('6.200 €'));
  assert.match(vehicleMarkdown(all.find((v) => v.model === '118i')!, all), /Verfügbarkeit: nicht mehr verfügbar/);
});
test('Anfrage: ein Kontaktweg genügt, Unsinn wird abgelehnt', () => {
  const ok = (d: object) => inquirySchema.safeParse({ kind: 'frage', name: 'Test Person', kontakt: '0151 2345678', ...d }).success;
  assert.ok(ok({})); assert.ok(ok({ kontakt: 'a@example.org' })); assert.ok(!ok({ kontakt: 'hallo' })); assert.ok(!ok({ name: '' }));
  assert.ok(!ok({ kind: 'ankauf' })); assert.ok(ok({ kind: 'ankauf', auto_marke: 'BMW', auto_modell: '118d' })); assert.ok(!ok({ kind: 'admin' }));
  const row = toRow(inquirySchema.parse({ kind: 'probefahrt', name: 'Test', kontakt: 'a@example.org', termin: 'Samstag', fotos: 99 }), 'id');
  assert.equal(row.base.email, 'a@example.org'); assert.equal(row.base.phone, null); assert.match(row.base.message, /Wunschtermin: Samstag/); assert.deepEqual(row.full.photos, []);
});
test('Herkunft', () => {
  assert.equal(sourceOf('?utm_source=instagram&utm_campaign=reel-bmw', '', 'autosmaya.de'), 'instagram reel-bmw');
  assert.equal(sourceOf('', 'https://chatgpt.com/', 'autosmaya.de'), 'ChatGPT'); assert.equal(sourceOf('', 'https://www.google.de/', 'autosmaya.de'), 'Suchmaschine');
  assert.equal(sourceOf('', 'https://autosmaya.de/x', 'www.autosmaya.de'), 'Direkt'); assert.equal(sourceOf('', '', 'autosmaya.de'), 'Direkt');
});
