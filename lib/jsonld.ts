import type { AutoDealer, BreadcrumbList, FAQPage, ItemList, WithContext, Graph, Thing } from 'schema-dts';
import { business, SITE_URL } from './business.ts';
import { services, type Faq } from './content.ts';
import type { Vehicle } from './vehicle.ts';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
const dealerId = `${SITE_URL}/#haendler`;

export const dealer = (): AutoDealer => ({
  '@type': 'AutoDealer', '@id': dealerId, name: business.name, alternateName: business.claim, url: SITE_URL,
  logo: `${SITE_URL}/marke/logo-hell.png`, image: `${SITE_URL}/marke/logo-hell.png`,
  telephone: business.mobile.e164, email: business.email,
  address: { '@type': 'PostalAddress', streetAddress: business.street, postalCode: business.postalCode, addressLocality: business.city, addressRegion: business.region, addressCountry: 'DE' },
  openingHoursSpecification: business.hours.map((h) => ({ '@type': 'OpeningHoursSpecification' as const, dayOfWeek: h.days.map((d) => DAYS[d - 1]), opens: h.opens, closes: h.closes })),
  hasMap: business.mapsUrl, currenciesAccepted: 'EUR', paymentAccepted: 'Überweisung, Barzahlung', areaServed: { '@type': 'City', name: business.city },
  makesOffer: ['Gebrauchtwagenverkauf', 'Fahrzeugankauf', ...services.map((s) => s.title)].map((name) => ({ '@type': 'Offer' as const, itemOffered: { '@type': 'Service' as const, name } })),
  sameAs: business.social.map((s) => s.url),
});

export const siteGraph = (): Graph => ({
  '@context': 'https://schema.org',
  '@graph': [dealer(), {
    '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: business.name, inLanguage: 'de-DE', publisher: { '@id': dealerId },
    potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/fahrzeuge?q={search_term_string}`, 'query-input': 'required name=search_term_string' } as never,
  }],
});

/** Fragen und Antworten, wortgleich mit der Seite. Google zeigt dafür keine eigene Darstellung mehr; hilft Maschinen beim Zuordnen. */
export const faqPage = (items: Faq[]): WithContext<FAQPage> => ({
  '@context': 'https://schema.org', '@type': 'FAQPage', about: { '@id': dealerId },
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.question, url: `${SITE_URL}/haeufige-fragen#${f.id}`, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
});

export const breadcrumbs = (items: [string, string][]): WithContext<BreadcrumbList> => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE_URL}${path}` })),
});

export const vehicleList = (vehicles: Vehicle[]): WithContext<ItemList> => ({
  '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: vehicles.length,
  itemListElement: vehicles.map((v, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${v.path}`, name: v.title })),
});

const TRANSMISSION = { automatik: 'https://schema.org/AutomaticTransmission', schaltgetriebe: 'https://schema.org/ManualTransmission' };

/** Product + Car mit Offer. Nur Felder, die auch sichtbar auf der Seite stehen. */
export const vehicleSchema = (v: Vehicle): WithContext<Thing> => ({
  '@context': 'https://schema.org', '@type': ['Product', 'Car'], '@id': `${SITE_URL}${v.path}#fahrzeug`,
  name: `${v.title} (${v.year})`, url: `${SITE_URL}${v.path}`, sku: v.id.slice(0, 8),
  brand: { '@type': 'Brand', name: v.brand }, model: v.model, itemCondition: 'https://schema.org/UsedCondition',
  dateVehicleFirstRegistered: String(v.year), mileageFromOdometer: { '@type': 'QuantitativeValue', value: v.mileage, unitCode: 'KMT' },
  ...(v.images.length && { image: v.images.slice(0, 10) }), ...(v.description && { description: v.description.slice(0, 5000) }),
  ...(v.fuel && { fuelType: v.fuel }), ...(v.gearboxKey && { vehicleTransmission: TRANSMISSION[v.gearboxKey] }), ...(v.color && { color: v.color }),
  ...(v.kw && { vehicleEngine: { '@type': 'EngineSpecification', enginePower: { '@type': 'QuantitativeValue', value: v.kw, unitCode: 'KWT' } } }),
  offers: { '@type': 'Offer', price: v.price, priceCurrency: 'EUR', url: `${SITE_URL}${v.path}`, itemCondition: 'https://schema.org/UsedCondition',
    availability: v.status === 'sold' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock', seller: { '@id': dealerId } },
}) as never;
