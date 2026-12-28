/** Markdown-Fassung der Website. Nutzt dieselben Daten wie die HTML-Seiten; keine eigenen Aussagen. */
import { address, business, CREDIT_WARNING, hoursText, SITE_URL } from './business.ts';
import { faqs, services } from './content.ts';
import { legal } from './legal.ts';
import { applyFilters, describeFilters, type Filters } from './search.ts';
import { formatDate, formatPrice, keyFacts, similarTo, type Vehicle } from './vehicle.ts';

/** Freitext aus der Datenbank darf weder Struktur noch HTML einschleusen. */
export const esc = (s: string) => s.replace(/[\\`*_{}[\]<>#|~]/g, '\\$&').replace(/\s+/g, ' ').trim();
const abs = (p: string) => `${SITE_URL}${p}`;
const bullets = (rows: { label: string; value: string }[]) => rows.map((r) => `- ${r.label}: ${esc(r.value)}`).join('\n');
const doc = (path: string, title: string, parts: (string | false | undefined)[]) =>
  [`# ${title}`, `Quelle: ${abs(path)}`, ...parts].filter(Boolean).join('\n\n') + '\n';

export const contactBlock = () => [
  '## Kontakt', [
    `- Adresse: ${address}`, `- Mobil: ${business.mobile.display} (${business.mobile.e164})`,
    `- Festnetz: ${business.landline.display}`, `- E-Mail: ${business.email}`,
    ...hoursText.map((h) => `- Öffnungszeiten: ${h}`), `- Anfrageformular: ${abs('/kontakt')}`].join('\n')].join('\n\n');

export const vehicleLine = (v: Vehicle) =>
  `- [${esc(v.title)}](${abs(v.path)}): ${formatPrice(v.price)}, ${keyFacts(v).map(esc).join(', ')}${v.damaged ? ', Unfallfahrzeug' : ''}`;

export function vehicleFaq(v: Vehicle): { question: string; answer: string }[] {
  const sold = v.status === 'sold';
  return [
    { question: 'Was kostet dieses Fahrzeug?', answer: sold ? 'Das Fahrzeug ist verkauft.' : `${formatPrice(v.price)}. ${v.taxNote}.` },
    { question: 'Ist dieses Fahrzeug noch verfügbar?', answer: sold ? 'Nein, es ist verkauft.' : 'Ja, es ist im Bestand als verfügbar eingetragen. Reserviert ist es erst nach Absprache.' },
    ...(v.features.length ? [{ question: 'Welche Ausstattung hat das Fahrzeug?', answer: `${v.features.join(', ')}.` }] : []),
    ...(sold ? [] : [
      { question: 'Kann ich eine Probefahrt vereinbaren?', answer: faqs.find((f) => f.id === 'probefahrt')!.answer },
      { question: 'Kann ich mein jetziges Auto in Zahlung geben?', answer: faqs.find((f) => f.id === 'inzahlungnahme')!.answer },
    ]),
  ];
}

export function vehicleMarkdown(v: Vehicle, all: Vehicle[]): string {
  const similar = similarTo(v, all, 3);
  return doc(v.path, esc(`${v.title} (${v.year})`), [
    [`- Preis: ${v.status === 'sold' ? 'verkauft' : formatPrice(v.price)}`, `- Verfügbarkeit: ${v.status === 'sold' ? 'verkauft' : 'verfügbar'}`,
      v.status === 'available' && `- Steuer: ${v.taxNote}`, `- Fahrzeugnummer: ${v.id.slice(0, 8)}`, `- Letzte Änderung am Datensatz: ${formatDate(v.updatedAt)}`].filter(Boolean).join('\n'),
    `## Fahrzeugdaten\n\n${bullets(v.facts)}`,
    v.condition.length > 0 && `## Zustand\n\n${bullets(v.condition)}`,
    v.defects.length > 0 && `## Bekannte Mängel und Gebrauchsspuren\n\n${v.defects.map((d) => `- ${esc(d)}`).join('\n')}`,
    v.features.length > 0 && `## Ausstattung\n\n${v.features.map((f) => `- ${esc(f)}`).join('\n')}`,
    v.description && `## Beschreibung (Freitext aus dem Inserat)\n\n${v.description.split(/\n+/).filter(Boolean).map((l) => `> ${esc(l)}`).join('\n>\n')}`,
    `## Fragen und Antworten\n\n${vehicleFaq(v).map((f) => `### ${f.question}\n\n${esc(f.answer)}`).join('\n\n')}`,
    v.images.length > 0 && `## Bilder\n\n${v.images.slice(0, 10).map((u, i) => `- [Bild ${i + 1}](${encodeURI(decodeURI(u))})`).join('\n')}`,
    similar.length > 0 && `## Ähnliche Fahrzeuge\n\n${similar.map(vehicleLine).join('\n')}`,
    contactBlock(),
  ]);
}

export function stockMarkdown(all: Vehicle[], filters: Filters = {}, query = ''): string {
  const hits = applyFilters(all, filters); const active = describeFilters(filters);
  return doc(`/fahrzeuge${query}`, 'Verfügbare Fahrzeuge', [
    `${hits.length} ${hits.length === 1 ? 'Fahrzeug' : 'Fahrzeuge'}${active.length ? ` für: ${active.map((a) => esc(a.label)).join(', ')}` : ' im Bestand'}.`,
    hits.map(vehicleLine).join('\n'),
    `Filter als URL-Parameter: marke, modell, preis_von, preis_bis, km_bis, ez_ab, ps_ab, kraftstoff (benzin, diesel, hybrid, elektro, gas), getriebe (automatik, schaltgetriebe), sort (neu, preis, preis-ab, km, baujahr). Beispiel: ${abs('/fahrzeuge?preis_bis=10000&getriebe=automatik')}`,
  ]);
}

export const outageMarkdown = () => `# Fahrzeugbestand\n\nDer Bestand ist gerade nicht abrufbar. Bitte später erneut versuchen oder anrufen: ${business.mobile.display}.\n`;

const faqList = (items = faqs) => items.map((f) => `### ${f.question}\n\n${f.answer}`).join('\n\n');
const serviceList = () => services.map((s) => `- **${s.title}:** ${s.text}${'note' in s ? ` ${s.note}` : ''}`).join('\n');

/** Alle Seiten ohne Fahrzeugbezug sowie Startseite und Bestand. */
export function pageMarkdown(path: string, all: Vehicle[]): string | undefined {
  const page = path.slice(1);
  if (path === '/') return doc('/', business.claim, [
    `Gebrauchtwagenhändler in ${business.city}. ${all.filter((v) => v.status === 'available').length} Fahrzeuge sind verfügbar.`,
    `## Neu im Bestand\n\n${applyFilters(all, {}).slice(0, 8).map(vehicleLine).join('\n')}\n\nAlle Fahrzeuge: ${abs('/fahrzeuge.md')}`,
    `## Leistungen\n\n- **Fahrzeugankauf:** ${abs('/fahrzeugankauf')}\n${serviceList()}`, contactBlock()]);
  if (path === '/fahrzeugankauf') return doc(path, 'Auto verkaufen', [faqList(faqs.filter((f) => f.topic === 'verkaufen')), contactBlock()]);
  if (path === '/service') return doc(path, 'Service', [serviceList(), contactBlock()]);
  if (path === '/haeufige-fragen') return doc(path, 'Häufige Fragen', [faqList(), contactBlock()]);
  if (path === '/kontakt') return doc(path, 'Kontakt', [contactBlock().replace('## Kontakt\n\n', '')]);
  if (page in legal) { const l = legal[page as keyof typeof legal]; return doc(path, l.title, l.sections.map((s) => `## ${s.title}\n\n${s.paragraphs.join('\n\n')}`)); }
  return undefined;
}

export function llmsTxt(all: Vehicle[], ok: boolean): string {
  const n = all.filter((v) => v.status === 'available').length;
  return `# ${business.claim}

> Gebrauchtwagenhändler in ${business.city}: Verkauf, Ankauf und Inzahlungnahme.${ok ? ` Derzeit ${n} verfügbare Fahrzeuge.` : ''} Adresse: ${address}. Telefon: ${business.mobile.display}.

Jede Seite gibt es auch als Markdown: \`.md\` an die Adresse hängen oder \`Accept: text/markdown\` senden. Preise und Verfügbarkeit stammen aus der Bestandsverwaltung und sind höchstens etwa fünf Minuten alt. Anfragen sind unverbindlich; online kann nichts gekauft oder reserviert werden. ${CREDIT_WARNING}

## Fahrzeuge

- [Verfügbare Fahrzeuge](${abs('/fahrzeuge.md')}): aktueller Bestand mit Preis, Kilometerstand und Links
- [Fahrzeugsuche](${abs('/.well-known/search?q=Automatik+bis+15000+Euro')}): Suche in natürlicher Sprache, Parameter \`q\`
- [Fahrzeug-API](${abs('/openapi.json')}): Bestand als JSON, nur lesend

## Unternehmen

- [Kontakt und Öffnungszeiten](${abs('/kontakt.md')})
- [Auto verkaufen](${abs('/fahrzeugankauf.md')}): Ankauf von Privatpersonen
- [Service](${abs('/service.md')}): Inzahlungnahme, Finanzierung, Zulassung
- [Häufige Fragen](${abs('/haeufige-fragen.md')})

## Optional

- [Alles in einer Datei](${abs('/llms-full.txt')})
- [Impressum](${abs('/impressum.md')})
`;
}
