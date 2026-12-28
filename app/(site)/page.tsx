import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { FaqList } from '@/components/site/Faq.tsx';
import { Location } from '@/components/site/Location.tsx';
import { BrandBand, WordReveal } from '@/components/site/Motion.tsx';
import { Rail } from '@/components/site/Rail.tsx';
import { Services } from '@/components/site/Services.tsx';
import { Stage } from '@/components/site/Stage.tsx';
import { Outage, VehicleCard } from '@/components/site/VehicleCard.tsx';
import { business } from '@/lib/business.ts';
import { faqs, sellSteps } from '@/lib/content.ts';
import { pageMeta } from '@/lib/meta.ts';
import { available, getStockForStaticPage } from '@/lib/stock.ts';
import { formatPrice, keyFacts, stockSummary } from '@/lib/vehicle.ts';

export const revalidate = 300;
const title = 'Gebrauchtwagen in Dortmund kaufen und verkaufen';
export const metadata = pageMeta('/', title, 'Gebrauchtwagen bei Autosmaya in Dortmund: aktueller Bestand mit Preis und Daten, Probefahrt anfragen, eigenes Auto verkaufen oder in Zahlung geben.', { title: { absolute: `${title} | Autosmaya` } });

const STEPS = [5000, 10000, 15000, 20000, 30000, 50000];

export default async function Home() {
  const stock = await getStockForStaticPage(); const cars = available(stock);
  // Nur Preisgrenzen anbieten, hinter denen auch Fahrzeuge stehen und die wirklich etwas eingrenzen.
  const budgets = STEPS.map((max) => ({ max, n: cars.filter((v) => v.price <= max).length })).filter((b, i, a) => b.n > 0 && b.n < cars.length && b.n !== a[i - 1]?.n).slice(0, 4);
  // Das erste Foto ist oft eine Werbemontage mit Text. Für die Bühne zählt das ruhige zweite Bild.
  const stage = cars.filter((v) => v.images.length).slice(0, 5).map((v) => ({ href: v.path, title: v.title, facts: keyFacts(v).slice(0, 3).join(', '), price: formatPrice(v.price), image: v.images[1] ?? v.images[0] }));
  return (
    <>
      <Stage cars={stage}>
        <h1><span className="zeile"><span>Ihr nächstes</span></span> <span className="zeile"><span>Auto steht</span></span> <span className="zeile gold"><span>in Dortmund.</span></span></h1>
        {cars.length > 0 && <p>{stockSummary(cars)}</p>}
        <form action="/fahrzeuge" className="suchfeld" role="search"><input type="search" name="q" aria-label="Fahrzeug suchen, in eigenen Worten" placeholder="z. B. Automatik bis 12.000 €" maxLength={120} enterKeyHint="search" /><button className="knopf gold" type="submit">Suchen</button></form>
        {budgets.length > 0 && <ul className="budgets" aria-label="Nach Preis">{budgets.map((b) => <li key={b.max}><Link href={`/fahrzeuge?preis_bis=${b.max}`}>bis {formatPrice(b.max)} <span>({b.n})</span></Link></li>)}</ul>}
      </Stage>
      <BrandBand brands={[...new Set(cars.map((v) => v.brand))]} />

      <section className="abschnitt neu">
        {!stock.ok ? <div className="rand"><h2>Neu im Bestand</h2><Outage phone={business.mobile.display} mobileDe={business.mobileDeUrl} /></div>
          : !cars.length ? <div className="rand"><h2>Neu im Bestand</h2><p>Zurzeit ist kein Fahrzeug eingestellt. <Link href="/kontakt">Sagen Sie uns, was Sie suchen.</Link></p></div>
          : <Rail label="Neu im Bestand" head={<h2>Neu im Bestand</h2>}>{cars.slice(0, 8).map((v) => <li key={v.id}><VehicleCard v={v} sizes="(min-width: 800px) 34vw, 272px" /></li>)}
              <li className="reihe-ende"><Link href="/fahrzeuge"><span>Alle {cars.length} Fahrzeuge ansehen</span><ArrowRight size={40} aria-hidden /></Link></li></Rail>}
      </section>

      <section className="rand aussage"><WordReveal text="Ansehen, einsteigen, Probe fahren. Und wenn Sie mögen, nehmen wir Ihr altes Auto gleich in Zahlung." /></section>

      <section className="ankauf">
        <div className="rand">
          <div className="ankauf-kopf"><h2>Auto verkaufen? Wir kaufen an.</h2>
            <form action="/fahrzeugankauf" className="ankauf-start"><div className="feld"><label htmlFor="a-marke">Marke</label><input id="a-marke" name="marke" autoComplete="off" maxLength={80} /></div><div className="feld"><label htmlFor="a-modell">Modell</label><input id="a-modell" name="modell" autoComplete="off" maxLength={80} /></div><div className="feld"><label htmlFor="a-km">Kilometerstand</label><input id="a-km" name="km" inputMode="numeric" maxLength={20} /></div><button className="knopf gold" type="submit">Weiter</button></form></div>
          <ol className="stapel">{sellSteps.map((s, i) => <li key={s.title} style={{ '--i': i } as React.CSSProperties}><div><b aria-hidden>{i + 1}</b><h3>{s.title}</h3><p>{s.text}</p></div></li>)}</ol>
        </div>
      </section>

      <section className="rand abschnitt"><h2>Rund um den Kauf</h2><Services /></section>
      <section className="rand abschnitt zweispaltig"><h2>Vor dem Besuch oft gefragt</h2><FaqList items={faqs.filter((f) => ['probefahrt', 'kauf-ablauf', 'inzahlungnahme', 'auto-verkaufen'].includes(f.id))} more /></section>
      <Location />
    </>
  );
}
