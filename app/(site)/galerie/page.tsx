import Link from 'next/link';
import { CarImage } from '@/components/site/CarImage.tsx';
import { Outage } from '@/components/site/VehicleCard.tsx';
import { business } from '@/lib/business.ts';
import { available, getStockForStaticPage } from '@/lib/stock.ts';

export const revalidate = 300;
// Zeigt nur Fotos, die es auch auf den Fahrzeugseiten gibt, deshalb nicht im Suchindex.
export const metadata = { title: 'Galerie', description: 'Alle Fotos der verfügbaren Fahrzeuge.', alternates: { canonical: '/galerie' }, robots: { index: false, follow: true } };
export default async function Page() {
  const stock = await getStockForStaticPage();
  return <div className="rand seite"><h1>Galerie</h1>{!stock.ok ? <Outage phone={business.mobile.display} mobileDe={business.mobileDeUrl} /> :
    <ul className="raster">{available(stock).flatMap((v) => v.images.slice(0, 6).map((src, i) => <li key={src + i}><Link href={v.path} className="bild" aria-label={`${v.title}, Foto ${i + 1}`}><CarImage src={src} alt="" sizes="(min-width: 1200px) 25vw, (min-width: 720px) 45vw, 92vw" /></Link></li>))}</ul>}</div>;
}
