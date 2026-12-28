import Link from 'next/link';
import { ViewTransition } from 'react';
import { cutoutOf } from '@/lib/freisteller.ts';
import { formatPrice, isNew, keyFacts, type Vehicle } from '@/lib/vehicle.ts';
import { CardPhotos } from './CardPhotos.tsx';
import { SaveButton } from './client.tsx';

export function VehicleCard({ v, priority, shared = true, sizes = '(min-width: 1200px) 30vw, (min-width: 720px) 45vw, 92vw' }: { v: Vehicle; priority?: boolean; shared?: boolean; sizes?: string }) {
  const short = v.id.slice(0, 8); const [year, km, ...rest] = keyFacts(v);
  const image = <CardPhotos images={v.images} cut={cutoutOf(v.id)} priority={priority} sizes={sizes} />;
  return (
    <article className="karte">
      <Link href={v.path} className="karte-link">
        {shared ? <ViewTransition name={`fahrzeug-${short}`}>{image}</ViewTransition> : image}
        <h3>{v.title}</h3>
        <div className="karte-fuss"><p className="karte-daten">{year}, {km}{rest.length > 0 && <><br />{rest.join(', ')}</>}{v.damaged && <><br />Unfallfahrzeug</>}</p>
        <p className="karte-preis">{formatPrice(v.price)}</p></div>
      </Link>
      {isNew(v) && <span className="karte-neu">Neu im Bestand</span>}
      <SaveButton id={short} title={v.title} />
    </article>
  );
}
export const VehicleGrid = ({ vehicles, priority = 0, shared }: { vehicles: Vehicle[]; priority?: number; shared?: boolean }) => (
  <ul className="raster">{vehicles.map((v, i) => <li key={v.id}><VehicleCard v={v} priority={i < priority} shared={shared} /></li>)}</ul>
);

export const Outage = ({ phone, mobileDe }: { phone: string; mobileDe: string }) => (
  <div className="hinweis" role="status"><h2>Der Bestand lädt gerade nicht.</h2><p>Das liegt an unserer Technik. Versuchen Sie es gleich noch einmal, rufen Sie uns an ({phone}) oder sehen Sie sich <a href={mobileDe} rel="noopener">unsere Inserate bei mobile.de</a> an.</p></div>
);
