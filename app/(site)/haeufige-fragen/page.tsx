import { FaqList } from '@/components/site/Faq.tsx';
import { JsonLd } from '@/components/site/JsonLd.tsx';
import { faqs } from '@/lib/content.ts';
import { breadcrumbs, faqPage } from '@/lib/jsonld.ts';
import { pageMeta } from '@/lib/meta.ts';

export const metadata = pageMeta('/haeufige-fragen', 'Häufige Fragen zu Kauf und Verkauf', 'Antworten zu Probefahrt, Kaufablauf, Inzahlungnahme, Finanzierung, Ankauf, Unterlagen und Öffnungszeiten bei Autosmaya in Dortmund.');
const TOPICS = [['kaufen', 'Auto kaufen'], ['verkaufen', 'Auto verkaufen'], ['kontakt', 'Standort und Zeiten']] as const;
export default function Page() {
  return <div className="rand seite"><h1>Häufige Fragen</h1>{TOPICS.map(([t, label]) => <section key={t} className="abschnitt zweispaltig"><h2>{label}</h2><FaqList items={faqs.filter((f) => f.topic === t)} /></section>)}<JsonLd data={faqPage(faqs)} /><JsonLd data={breadcrumbs([['Startseite', '/'], ['Häufige Fragen', '/haeufige-fragen']])} /></div>;
}
