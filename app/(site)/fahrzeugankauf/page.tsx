import type { Metadata } from 'next';
import { FaqList } from '@/components/site/Faq.tsx';
import { InquiryForm } from '@/components/site/InquiryForm.tsx';
import { JsonLd } from '@/components/site/JsonLd.tsx';
import { business, whatsappUrl } from '@/lib/business.ts';
import { faqs } from '@/lib/content.ts';
import { breadcrumbs } from '@/lib/jsonld.ts';
import { pageMeta } from '@/lib/meta.ts';

export const metadata: Metadata = pageMeta('/fahrzeugankauf', 'Auto verkaufen in Dortmund', 'Gebrauchtwagen an Autosmaya in Dortmund verkaufen: Eckdaten und Fotos schicken, erste Einschätzung bekommen, Termin vereinbaren. Unverbindlich.');
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  const p = await searchParams; const s = (k: string) => (typeof p[k] === 'string' ? p[k].slice(0, 80) : '');
  return (
    <div className="rand seite">
      <h1>Auto verkaufen in Dortmund</h1>
      <div className="mit-rand">
        <InquiryForm kinds={['ankauf']} submit="Auto anbieten" defaults={{ auto_marke: s('marke'), auto_modell: s('modell'), auto_km: s('km') }} />
        <aside><h2>So geht es weiter</h2><ol className="schritte"><li>Wir sehen uns Ihre Angaben an und melden uns mit einer ersten Einschätzung.</li><li>Passt die Richtung, kommen Sie mit dem Auto vorbei.</li><li>Nach der Besichtigung machen wir Ihnen ein verbindliches Angebot.</li></ol>
          <p>Lieber direkt sprechen?<br /><a href={`tel:${business.mobile.e164}`} data-ereignis="anruf">{business.mobile.display}</a> oder <a href={whatsappUrl('Hallo, ich möchte mein Auto verkaufen: ')} target="_blank" rel="noopener" data-ereignis="whatsapp">WhatsApp</a></p></aside>
      </div>
      <section className="abschnitt zweispaltig"><h2>Fragen zum Verkauf</h2><FaqList items={faqs.filter((f) => f.topic === 'verkaufen' || f.id === 'inzahlungnahme')} /></section>
      <JsonLd data={breadcrumbs([['Startseite', '/'], ['Auto verkaufen', '/fahrzeugankauf']])} />
    </div>
  );
}
