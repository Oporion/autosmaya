import { address, business, SITE_URL } from './business.ts';
import { faqs } from './content.ts';
import { esc, vehicleLine } from './markdown.ts';
import { applyFilters, describeFilters, parseText, toQuery, type Filters } from './search.ts';
import type { Vehicle } from './vehicle.ts';

export type Answer = {
  query: string; filters: Filters; understood: string[]; ignored: string[];
  answers: { question: string; answer: string; url: string }[]; total: number; vehicles: Vehicle[];
};
const words = (s: string) => new Set(s.toLowerCase().split(/[^a-zäöüß]+/).filter((w) => w.length > 2));
const LOOKS_FOR_CARS = /fahrzeug(?!ankauf|schein|brief)|autos\b|wagen|bestand|modelle/i;

/** Beantwortet Fragen nur aus vorhandenen Texten und dem Bestand. Kein Sprachmodell, keine Kosten je Abfrage. */
export function answer(query: string, all: Vehicle[]): Answer {
  const q = query.trim().slice(0, 300);
  const { filters, ignored } = parseText(q, all);
  const tokens = words(q);
  const answers = faqs
    .map((f) => ({ f, score: [...words(f.keywords)].filter((k) => tokens.has(k)).length }))
    .filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 3)
    .map(({ f }) => ({ question: f.question, answer: f.answer, url: `${SITE_URL}/haeufige-fragen#${f.id}` }));
  const understood = describeFilters(filters).map((d) => d.label);
  const wantsCars = understood.length > 0 || (answers.length === 0 && LOOKS_FOR_CARS.test(q));
  const hits = wantsCars ? applyFilters(all, filters) : [];
  return { query: q, filters, understood, ignored: wantsCars ? ignored : [], answers, total: hits.length, vehicles: hits.slice(0, 20) };
}

export function answerMarkdown(a: Answer): string {
  const out = [`# Suche: ${esc(a.query)}`];
  if (a.answers.length) out.push(...a.answers.map((x) => `## ${x.question}\n\n${x.answer}\n\nQuelle: ${x.url}`));
  if (a.understood.length || a.total) {
    out.push(`## Fahrzeuge\n\n${a.total} verfügbar${a.understood.length ? ` für: ${a.understood.map(esc).join(', ')}` : ''}.`);
    if (a.vehicles.length) out.push(a.vehicles.map(vehicleLine).join('\n'));
    out.push(`Alle Treffer: ${SITE_URL}/fahrzeuge${toQuery(a.filters)}`);
  }
  if (a.ignored.length) out.push(`Nicht als Suchkriterium erkannt: ${a.ignored.map(esc).join(', ')}.`);
  if (out.length === 1) out.push(`Dazu gibt es auf der Website keine Angabe. Bitte direkt fragen: ${business.name}, ${address}, ${business.mobile.display}, ${SITE_URL}/kontakt`);
  return out.join('\n\n') + '\n';
}
