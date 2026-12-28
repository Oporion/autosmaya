import { InquiryForm } from '@/components/site/InquiryForm.tsx';
import { Services } from '@/components/site/Services.tsx';
import { pageMeta } from '@/lib/meta.ts';

export const metadata = pageMeta('/service', 'Inzahlungnahme, Finanzierung und Zulassung', 'Was Autosmaya in Dortmund rund um den Autokauf anbietet: Inzahlungnahme, Vermittlung einer Finanzierung und Zulassung.');
export default function Page() {
  return <div className="rand seite"><h1>Service rund um den Kauf</h1><Services heading="h2" /><section className="abschnitt zweispaltig"><h2>Dazu anfragen</h2><InquiryForm kinds={['inzahlungnahme', 'finanzierung', 'rueckruf']} /></section></div>;
}
