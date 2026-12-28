import Link from 'next/link';
import { CarImage } from '@/components/site/CarImage.tsx';
import { Outage } from '@/components/site/VehicleCard.tsx';
import { business } from '@/lib/business.ts';
import { getStockForStaticPage } from '@/lib/stock.ts';
import type { Vehicle } from '@/lib/vehicle.ts';

export const revalidate = 300;
// Zeigt nur Fotos, die es auch auf den Fahrzeugseiten gibt, deshalb nicht im Suchindex.
export const metadata = { title: 'Galerie', description: 'Fotos der Fahrzeuge, die bei uns stehen oder standen.', alternates: { canonical: '/galerie' }, robots: { index: false, follow: true } };

const Wall = ({ cars }: { cars: Vehicle[] }) => <ul className="fotowand">{cars.map((v) => (
  <li key={v.id}><Link href={v.path}><span className="bild"><CarImage src={v.images[0]} alt="" sizes="(min-width: 1200px) 22vw, (min-width: 600px) 45vw, 92vw" /></span><span>{v.title}<small>{v.year}, {v.images.length === 1 ? '1 Foto' : `${v.images.length} Fotos`}</small></span></Link></li>))}</ul>;

export default async function Page() {
  const stock = await getStockForStaticPage(); const cars = stock.vehicles.filter((v) => v.images.length > 0);
  const here = cars.filter((v) => v.status === 'available'); 
  // Von offline genommenen Autos nur die mit gesicherten Fotos: bei mobile.de verschwinden sie nach einiger Zeit.
  const gone = cars.filter((v) => v.status === 'sold' && v.images.some((u) => !u.startsWith('https://img.classistatic.de/')));
  return <div className="rand seite"><h1>Galerie</h1>{!stock.ok ? <Outage phone={business.mobile.display} mobileDe={business.mobileDeUrl} /> : <>
    {here.length > 0 && <section><h2>Jetzt bei uns</h2><Wall cars={here} /></section>}
    {gone.length > 0 && <section className="abschnitt"><h2>Nicht mehr verfügbar</h2><Wall cars={gone} /></section>}</>}</div>;
}
