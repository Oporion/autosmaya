import type { Metadata } from 'next';
import Link from 'next/link';
import { X } from 'lucide-react';
import { Track } from '@/components/site/client.tsx';
import { FilterForm } from '@/components/site/FilterForm.tsx';
import { InquiryForm } from '@/components/site/InquiryForm.tsx';
import { JsonLd } from '@/components/site/JsonLd.tsx';
import { Outage, VehicleGrid } from '@/components/site/VehicleCard.tsx';
import { business } from '@/lib/business.ts';
import { breadcrumbs, vehicleList } from '@/lib/jsonld.ts';
import { pageMeta } from '@/lib/meta.ts';
import { applyFilters, describeFilters, parseParams, toQuery } from '@/lib/search.ts';
import { available, getStock } from '@/lib/stock.ts';
import { stockSummary } from '@/lib/vehicle.ts';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const CAMPAIGN = /^(utm_|gclid|fbclid|igsh)/;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const cars = available(await getStock()); const names = [...new Set(cars.map((v) => v.title))].slice(0, 4).join(', ');
  const filtered = Object.keys(await searchParams).some((k) => !CAMPAIGN.test(k));
  // Nur die ungefilterte Übersicht gehört in den Suchindex.
  return pageMeta('/fahrzeuge', 'Gebrauchtwagen in Dortmund: aktueller Bestand', cars.length ? `${stockSummary(cars)} Zum Beispiel ${names}. Mit Fotos, Preis und Kilometerstand bei Autosmaya in Dortmund.` : 'Gebrauchtwagen von Autosmaya in Dortmund mit Preis, Kilometerstand, Erstzulassung und Fotos.', filtered ? { robots: { index: false, follow: true } } : {});
}

export default async function Page({ searchParams }: Props) {
  const stock = await getStock(); const cars = available(stock); const { filters, q, ignored } = parseParams(await searchParams, stock.vehicles);
  const hits = applyFilters(stock.vehicles, filters); const active = describeFilters(filters);
  const brands = Object.entries(Object.groupBy(cars, (v) => v.brand)).map(([b, l]): [string, number] => [b, l!.length]).sort((a, b) => a[0].localeCompare(b[0], 'de'));
  const near = hits.length ? [] : applyFilters(stock.vehicles, { preis_bis: filters.preis_bis && Math.round(filters.preis_bis * 1.2) }).slice(0, 4);
  return (
    <div className="rand seite">
      <div className="liste-kopf"><h1>Gebrauchtwagen in Dortmund</h1>{stock.ok && <p>{stockSummary(cars)}</p>}</div>
      {!stock.ok ? <Outage phone={business.mobile.display} mobileDe={business.mobileDeUrl} /> : <>
        <FilterForm key={JSON.stringify(filters)} filters={filters} brands={brands} active={active.length} />
        <div className="treffer"><p role="status"><strong>{hits.length === 1 ? '1 Fahrzeug' : `${hits.length} Fahrzeuge`}</strong>{ignored.length > 0 && <> Nicht als Kriterium erkannt: {ignored.join(', ')}.</>}</p>
          {active.length > 0 && <ul className="chips" aria-label="Aktive Filter">{active.map((a) => <li key={a.key}><Link href={`/fahrzeuge${toQuery(filters, a.key)}`} scroll={false}>{a.label}<X size={16} aria-hidden /><span className="unsichtbar"> entfernen</span></Link></li>)}<li><Link href="/fahrzeuge" scroll={false} className="alle">Alle zurücksetzen</Link></li></ul>}</div>
        {hits.length > 0 ? <><h2 className="unsichtbar">Gefundene Fahrzeuge</h2><VehicleGrid vehicles={hits} priority={2} /></> : (
          <div className="leer">
            <div><h2>Dazu steht gerade nichts auf dem Hof.</h2><p>Sagen Sie uns, was Sie suchen. Wir melden uns, wenn etwas Passendes hereinkommt.</p>
              <InquiryForm kinds={['suchauftrag']} submit="Suchauftrag senden" defaults={{ nachricht: active.map((a) => a.label).join(', ') || q }} /></div>
            {near.length > 0 && <div><h2>Vielleicht passt auch</h2><VehicleGrid vehicles={near} /></div>}
          </div>)}
        <p className="klein">Alle Angaben ohne Gewähr, Zwischenverkauf vorbehalten. Unsere Inserate finden Sie auch <a href={business.mobileDeUrl} rel="noopener" target="_blank">bei mobile.de</a>.</p>
      </>}
      <Track name="liste" /><JsonLd data={vehicleList(hits)} /><JsonLd data={breadcrumbs([['Startseite', '/'], ['Fahrzeuge', '/fahrzeuge']])} />
    </div>
  );
}
