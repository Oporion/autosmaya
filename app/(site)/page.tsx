import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { CarImage } from '@/components/site/CarImage.tsx';
import { FaqList } from '@/components/site/Faq.tsx';
import { Location } from '@/components/site/Location.tsx';
import { Services } from '@/components/site/Services.tsx';
import { Outage, VehicleGrid } from '@/components/site/VehicleCard.tsx';
import { business } from '@/lib/business.ts';
import { faqs } from '@/lib/content.ts';
import { pageMeta } from '@/lib/meta.ts';
import { available, getStockForStaticPage } from '@/lib/stock.ts';
import { formatPrice } from '@/lib/vehicle.ts';

export const revalidate = 300;
const title = 'Gebrauchtwagen in Dortmund kaufen und verkaufen';
export const metadata = pageMeta('/', title, 'Gebrauchtwagen bei Autosmaya in Dortmund: aktueller Bestand mit Preis und Daten, Probefahrt anfragen, eigenes Auto verkaufen oder in Zahlung geben.', { title: { absolute: `${title} | Autosmaya` } });

const STEPS = [5000, 10000, 15000, 20000, 30000, 50000];

export default async function Home() {
  const stock = await getStockForStaticPage(); const cars = available(stock); const lead = cars.find((v) => v.images.length);
  // Nur Preisgrenzen anbieten, hinter denen auch Fahrzeuge stehen und die wirklich etwas eingrenzen.
  const budgets = STEPS.map((max) => ({ max, n: cars.filter((v) => v.price <= max).length })).filter((b, i, a) => b.n > 0 && b.n < cars.length && b.n !== a[i - 1]?.n).slice(0, 4);
  return (
    <>
      <section className="held">
        <div className="held-text">
          <h1>Ihr nächstes Auto steht in Dortmund.</h1>
          {stock.ok && <p>{cars.length === 1 ? '1 Gebrauchtwagen ist' : `${cars.length} Gebrauchtwagen sind`} gerade verfügbar.</p>}
          <form action="/fahrzeuge" className="suchfeld" role="search"><input type="search" name="q" aria-label="Fahrzeug suchen, in eigenen Worten" placeholder="z. B. Automatik bis 12.000 €" maxLength={120} enterKeyHint="search" /><button className="knopf gold" type="submit">Suchen</button></form>
          {budgets.length > 0 && <ul className="budgets" aria-label="Nach Preis">{budgets.map((b) => <li key={b.max}><Link href={`/fahrzeuge?preis_bis=${b.max}`}>bis {formatPrice(b.max)} <span>({b.n})</span></Link></li>)}</ul>}
        </div>
        {/* Das erste Foto ist oft eine Werbemontage mit Text. Hier zählt das ruhige zweite Bild. */}
        {lead && <Link href={lead.path} className="held-bild"><span className="schnitt" aria-hidden /><span className="held-foto"><CarImage src={lead.images[1] ?? lead.images[0]} alt={`${lead.title}, neu im Bestand`} priority sizes="(min-width: 900px) 56vw, 100vw" /></span>
          <span className="held-schild"><strong>{lead.title}</strong> {formatPrice(lead.price)} <ArrowRight size={18} aria-hidden /></span></Link>}
      </section>

      <section className="rand abschnitt">
        <div className="kopfzeile"><h2>Neu im Bestand</h2>{cars.length > 0 && <Link href="/fahrzeuge" className="weiter">Alle {cars.length} Fahrzeuge <ArrowRight size={18} aria-hidden /></Link>}</div>
        {!stock.ok ? <Outage phone={business.mobile.display} mobileDe={business.mobileDeUrl} /> : cars.length ? <div className="neu-liste"><VehicleGrid vehicles={cars.slice(0, cars.length < 8 ? 4 : 8)} /></div> : <p>Zurzeit ist kein Fahrzeug eingestellt. <Link href="/kontakt">Sagen Sie uns, was Sie suchen.</Link></p>}
      </section>

      <section className="ankauf-band">
        <div className="rand">
          <div><h2>Auto verkaufen? Wir kaufen an.</h2><p>Eckdaten und Fotos schicken, erste Einschätzung bekommen, Termin machen. Auch ohne dass Sie bei uns kaufen.</p></div>
          <form action="/fahrzeugankauf" className="ankauf-start"><div className="feld"><label htmlFor="a-marke">Marke</label><input id="a-marke" name="marke" autoComplete="off" maxLength={80} /></div><div className="feld"><label htmlFor="a-modell">Modell</label><input id="a-modell" name="modell" autoComplete="off" maxLength={80} /></div><div className="feld"><label htmlFor="a-km">Kilometerstand</label><input id="a-km" name="km" inputMode="numeric" maxLength={20} /></div><button className="knopf gold" type="submit">Weiter</button></form>
        </div>
      </section>

      <section className="rand abschnitt"><h2>Rund um den Kauf</h2><Services /></section>
      <section className="rand abschnitt zweispaltig"><h2>Vor dem Besuch oft gefragt</h2><FaqList items={faqs.filter((f) => ['probefahrt', 'kauf-ablauf', 'inzahlungnahme', 'auto-verkaufen'].includes(f.id))} more /></section>
      <Location />
    </>
  );
}
