import { SITE_URL } from './business.ts';
import type { Vehicle } from './vehicle.ts';

export const publicVehicle = (v: Vehicle) => ({
  id: v.id.slice(0, 8), url: `${SITE_URL}${v.path}`, title: v.title, brand: v.brand, model: v.model, availability: v.status,
  price: { amount: v.price, currency: 'EUR', tax: v.taxNote }, firstRegistrationYear: v.year, mileageKm: v.mileage,
  fuel: v.fuel ?? null, gearbox: v.gearbox ?? null, powerKw: v.kw ?? null, powerPs: v.ps ?? null, color: v.color ?? null,
  accidentVehicle: v.damaged ? true : null, features: v.features, facts: v.facts, condition: v.condition, defects: v.defects, images: v.images, updatedAt: v.updatedAt,
});

const query = (name: string, type: string, description: string, extra = {}) => ({ name, in: 'query', required: false, description, schema: { type, ...extra } });
export const openapi = () => ({
  openapi: '3.1.0',
  info: { title: 'Autosmaya Fahrzeugbestand', version: '1.0.0', description: 'Öffentlicher Bestand, nur lesend. Preise in Euro. `null` heißt: keine Angabe hinterlegt.' },
  servers: [{ url: SITE_URL }],
  paths: {
    '/api/fahrzeuge': { get: { operationId: 'searchVehicles', summary: 'Verfügbare Fahrzeuge suchen und filtern', parameters: [
      query('q', 'string', 'Freitext, z. B. „Automatik bis 12.000 Euro“'), query('marke', 'string', 'Marke'), query('modell', 'string', 'Teil der Modellbezeichnung'),
      query('preis_von', 'integer', 'Mindestpreis in Euro'), query('preis_bis', 'integer', 'Höchstpreis in Euro'), query('km_bis', 'integer', 'Höchster Kilometerstand'),
      query('ez_ab', 'integer', 'Erstzulassung ab Jahr'), query('ps_ab', 'integer', 'Mindestleistung in PS'),
      query('kraftstoff', 'string', 'Kraftstoff', { enum: ['benzin', 'diesel', 'hybrid', 'elektro', 'gas'] }), query('getriebe', 'string', 'Getriebe', { enum: ['automatik', 'schaltgetriebe'] }),
      query('sort', 'string', 'Sortierung', { enum: ['neu', 'preis', 'preis-ab', 'km', 'baujahr'] })],
      responses: { 200: { description: 'Treffer', content: { 'application/json': { schema: { type: 'object', properties: { total: { type: 'integer' }, vehicles: { type: 'array', items: { type: 'object' } } } } } } }, 503: { description: 'Bestand nicht abrufbar' } } } },
    '/api/fahrzeuge/{id}': { get: { operationId: 'getVehicle', summary: 'Ein Fahrzeug mit allen Angaben', parameters: [{ name: 'id', in: 'path', required: true, description: 'Achtstellige Fahrzeugnummer', schema: { type: 'string', pattern: '^[0-9a-f]{8}$' } }],
      responses: { 200: { description: 'Fahrzeug, auch wenn nicht mehr verfügbar (availability: sold)' }, 404: { description: 'Unbekannt' }, 503: { description: 'Bestand nicht abrufbar' } } } },
    '/.well-known/search': { get: { operationId: 'askWebsite', summary: 'Frage in natürlicher Sprache zu Bestand oder Unternehmen', parameters: [{ ...query('q', 'string', 'Frage'), required: true }], responses: { 200: { description: 'Markdown, oder JSON bei Accept: application/json' } } } },
  },
});
