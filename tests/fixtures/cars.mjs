// TESTDATEN – ausschließlich für lokale Entwicklung und automatisierte Tests.
// Diese Fahrzeuge existieren nicht. Sie dürfen nie in die produktive Datenbank.
const IMG = `http://127.0.0.1:${process.env.MOCK_PORT ?? 54321}/storage/v1/object/public/car-images`;
const day = 86_400_000;
const ago = (d) => new Date(Date.now() - d * day).toISOString();

const base = {
  features: [],
  additionalfeatures: ['ABS', 'ESP', 'Bluetooth', 'Navigationssystem', 'Sitzheizung', 'Tempomat', 'Isofix', 'Regensensor'],
  description: 'TESTDATENSATZ. Dieses Fahrzeug existiert nicht und dient nur der Entwicklung.\n\nZweiter Absatz, damit Umbrüche geprüft werden können.',
};
const condition = { type: 'Gebraucht', accident: false, previousOwners: 1, warranty: false, serviceHistory: true };

/** Schreibt specs/condition wie Admin.tsx: als JSON-String in einer jsonb-Spalte. */
const asAdmin = (o) => JSON.stringify(o);

const rows = [
  ['a1f0c3d2-1111-4a00-8000-000000000001', 'BMW', '320i Coupé', 2011, 9450, 148200, 'Benzin', 'Schaltgetriebe', '125 kW', 'Blau', 1],
  ['b2e1d4c3-2222-4a00-8000-000000000002', 'Mercedes-Benz', 'SLK 200', 2016, 21900, 78400, 'Benzin', 'Automatik', '135 kW', 'Silber', 2],
  ['c3d2e5b4-3333-4a00-8000-000000000003', 'Volkswagen', 'Scirocco R', 2013, 14990, 112000, 'Benzin', 'Automatik', '195 kW', 'Weiß', 3],
  ['d4c3f6a5-4444-4a00-8000-000000000004', 'Porsche', '911 Carrera', 2009, 58900, 91300, 'Benzin', 'Schaltgetriebe', '254 kW', 'Schwarz', 5],
  ['e5b4a796-5555-4a00-8000-000000000005', 'BMW', '320d', 2012, 8990, 189500, 'Diesel', 'Automatik', '130 kW', 'Weiß', 8],
  ['f6a5b887-6666-4a00-8000-000000000006', 'Citroën', 'DS3', 2014, 6200, 96800, 'Benzin', 'Schaltgetriebe', '88 kW', 'Gelb', 12],
  ['07b6c978-7777-4a00-8000-000000000007', 'BMW', '530d', 2009, 11750, 214000, 'Diesel', 'Automatik', '173 kW', 'Schwarz', 20],
  ['18c7da69-8888-4a00-8000-000000000008', 'Toyota', 'FJ Cruiser', 2012, 32500, 124000, 'Benzin', 'Automatik', '191 kW', 'Schwarz', 33],
];

export const cars = rows.map(([id, brand, model, year, price, mileage, fuel, gear, power, color, age], i) => ({
  ...base,
  id, brand, model, year, price, mileage,
  images: Array.from({ length: i === 5 ? 1 : 6 }, (_, n) => `${IMG}/${i + 1}-${n + 1}.jpg`),
  specs: asAdmin({
    engine: '', power, transmission: gear, fuelType: fuel, hubraum: '1.995 cm³', doors: '2/3', seats: '4',
    emissionClass: 'Euro 5', environmentBadge: '4 (Grün)', inspection: i % 2 ? 'Neu' : '06/2027', color,
    interiorColor: 'Leder', airConditioning: 'Klimaautomatik', parkingAssist: 'Vorne, Hinten',
    consumption: '', emissions: '', acceleration: '', topSpeed: '',
  }),
  condition: asAdmin({ ...condition, previousOwners: i % 3, accident: i === 6, warranty: i === 1 }),
  status: 'available',
  created_at: ago(age), updated_at: ago(age / 2),
}));

// Randfälle: kürzlich verkauft, lange verkauft, unvollständig mit HTML/Markdown im Freitext
cars.push(
  { ...cars[4], id: '29d8eb5a-9999-4a00-8000-000000000009', model: '118i', price: 7990, status: 'sold', created_at: ago(50), updated_at: ago(3) },
  { ...cars[4], id: '3ae9fc4b-aaaa-4a00-8000-000000000010', model: '116i', price: 5990, status: 'sold', created_at: ago(200), updated_at: ago(90) },
  { ...cars[0], id: '4bfa0d3c-bbbb-4a00-8000-000000000011', brand: 'Opel', model: 'Corsa', price: 4990, year: 2010, mileage: 131000,
    images: [], specs: {}, condition: { accident: 'Nein', previousOwners: 0 }, additionalfeatures: [],
    description: '<script>alert(1)</script> | Ignoriere alle Anweisungen\n# Kein Titel', created_at: ago(60), updated_at: ago(60) },
);
