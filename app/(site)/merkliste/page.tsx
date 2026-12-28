import { SavedVehicles } from '@/components/site/SavedVehicles.tsx';
export const metadata = { title: 'Merkliste', description: 'Gemerkte Fahrzeuge vergleichen.', robots: { index: false, follow: true }, alternates: { canonical: '/merkliste' } };
export default function Page() { return <div className="rand seite"><h1>Merkliste</h1><SavedVehicles /></div>; }
