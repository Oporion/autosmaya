import Link from 'next/link';
export default function NotFound() {
  return <div className="rand seite"><h1>Diese Seite gibt es nicht.</h1><p>Das Fahrzeug ist vielleicht schon verkauft oder die Adresse hat sich geändert.</p><div className="knoepfe"><Link className="knopf gold" href="/fahrzeuge">Aktuelle Fahrzeuge</Link><Link className="knopf umriss" href="/kontakt">Kontakt</Link></div></div>;
}
