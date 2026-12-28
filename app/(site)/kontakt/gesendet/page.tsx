import Link from 'next/link';
export const metadata = { title: 'Anfrage gesendet', robots: { index: false } };
export default function Page() { return <div className="rand seite"><h1>Ihre Anfrage ist bei uns.</h1><p>Wir melden uns bei Ihnen. <Link href="/fahrzeuge">Zurück zu den Fahrzeugen</Link></p></div>; }
