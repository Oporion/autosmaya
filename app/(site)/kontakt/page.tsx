import { InquiryForm } from '@/components/site/InquiryForm.tsx';
import { Location } from '@/components/site/Location.tsx';
import { business } from '@/lib/business.ts';
import { pageMeta } from '@/lib/meta.ts';

export const metadata = pageMeta('/kontakt', 'Kontakt und Anfahrt', 'Autosmaya, Aplerbecker Straße 351, 44287 Dortmund. Telefon, WhatsApp, Öffnungszeiten und Anfrageformular.');
export default function Page() {
  return (
    <><div className="rand seite"><h1>Kontakt</h1><div className="mit-rand"><InquiryForm kinds={['allgemein', 'besichtigung', 'rueckruf']} />
      <aside><h2>Direkt erreichen</h2><dl className="daten"><div><dt>Mobil</dt><dd><a href={`tel:${business.mobile.e164}`} data-ereignis="anruf">{business.mobile.display}</a></dd></div><div><dt>Festnetz</dt><dd><a href={`tel:${business.landline.e164}`} data-ereignis="anruf">{business.landline.display}</a></dd></div><div><dt>E-Mail</dt><dd><a href={`mailto:${business.email}`} data-ereignis="email">{business.email}</a></dd></div><div><dt>Inhaber</dt><dd>{business.owner}</dd></div></dl></aside></div></div><Location /></>
  );
}
