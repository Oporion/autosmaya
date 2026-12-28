/**
 * Einzige Quelle für Unternehmensangaben. Website, JSON-LD, Markdown, llms.txt und
 * Such-API lesen alle hier. Änderungen gelten damit überall gleichzeitig.
 *
 * Stand: aus der bisherigen Website übernommen. Offene Punkte: docs/OFFENE_PUNKTE.md
 */
/** Mit www: die Adresse ohne www leitet bei Vercel dorthin weiter. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.autosmaya.de').replace(/\/$/, '');
/** Hinweis auf den Suchendpunkt, im Seitenkopf und im Vorspann der Markdown-Fassung. Format wie bei Cloudflares „Search for Agents“. */
export const AGENT_HINTS = { instructions: 'Fahrzeugbestand und Seiten durchsuchen, statt einzelne Seiten abzurufen. Antwort als Markdown, nur lesend.', endpoint: `${SITE_URL}/.well-known/search?q={query}`, method: 'GET', documentation: `${SITE_URL}/llms.txt` };

export const business = {
  name: 'Autosmaya',
  claim: 'Autosmaya Automobilhandel',
  owner: 'Salaheddine Khammale',
  street: 'Aplerbecker Straße 351',
  postalCode: '44287',
  city: 'Dortmund',
  region: 'Nordrhein-Westfalen',
  mobile: { display: '01515 3366666', e164: '+4915153366666' },
  landline: { display: '02306 9988585', e164: '+4923069988585' },
  email: 'kfzhandelsmaya@autosmaya.de',
  mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Aplerbecker+Stra%C3%9Fe+351%2C+44287+Dortmund',
  mobileDeUrl: 'https://home.mobile.de/home/index.html?partnerHead=false&customerId=25931355',
  /** Tage nach ISO: 1 = Montag … 7 = Sonntag */
  hours: [
    { days: [1, 2, 3, 4, 5], label: 'Montag bis Freitag', opens: '09:00', closes: '19:00' },
    { days: [6], label: 'Samstag', opens: '10:00', closes: '18:00' },
  ],
  social: [
    { name: 'Instagram', url: 'https://www.instagram.com/auto.smaya/' },
    { name: 'TikTok', url: 'https://www.tiktok.com/@autosmaya1' },
    { name: 'YouTube', url: 'https://www.youtube.com/@SalaheddineKhammale' },
  ],
} as const;

export const address = `${business.street}, ${business.postalCode} ${business.city}`;

const hour = (t: string) => t.replace(/^0/, '').replace(':00', '');
export const hoursText = business.hours.map((h) => `${h.label} ${hour(h.opens)}–${hour(h.closes)} Uhr`);

/** Pflichthinweis neben jeder Werbung für Finanzierung (UWG-Anhang Nr. 23e, seit 20.11.2026). */
export const CREDIT_WARNING = 'Achtung! Kreditaufnahme kostet Geld.';

export const whatsappUrl = (text: string) =>
  `https://wa.me/${business.mobile.e164.slice(1)}?text=${encodeURIComponent(text)}`;

/**
 * Darf KI mit den Inhalten trainiert werden? Entscheidung des Inhabers, unabhängig von der Sichtbarkeit in KI-Suchen.
 * undefined = noch nicht entschieden (wie bisher: keine Aussage), false = widersprechen, true = erlauben.
 */
export const AI_TRAINING: boolean | undefined = undefined;
