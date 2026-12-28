'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { business } from '@/lib/business.ts';
import { toggleSaved, useSaved } from '@/lib/client/saved.ts';
import type { publicVehicle } from '@/lib/public-api.ts';
import { formatKm, formatPrice } from '@/lib/vehicle.ts';
import { CarImage } from './CarImage.tsx';

type V = ReturnType<typeof publicVehicle>;
type Entry = V | 'weg' | 'fehler';
const rows: [string, (v: V) => string | null][] = [
  ['Preis', (v) => (v.availability === 'sold' ? 'Nicht mehr verfügbar' : formatPrice(v.price.amount))], ['Erstzulassung', (v) => String(v.firstRegistrationYear)], ['Kilometerstand', (v) => formatKm(v.mileageKm)],
  ['Leistung', (v) => (v.powerPs ? `${v.powerKw} kW (${v.powerPs} PS)` : null)], ['Kraftstoff', (v) => v.fuel], ['Getriebe', (v) => v.gearbox], ['Farbe', (v) => v.color],
  ...['Hauptuntersuchung', 'Vorbesitzer', 'Unfall'].map((l): [string, (v: V) => string | null] => [l, (v) => v.condition.find((c) => c.label === l)?.value ?? null]),
];

export function SavedVehicles() {
  const saved = useSaved(); const [data, setData] = useState<Record<string, Entry>>({}); const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    void Promise.all(saved.slice(0, 12).map(async (id): Promise<[string, Entry]> => { try { const r = await fetch(`/api/fahrzeuge/${id}`); return [id, r.ok ? await r.json() : r.status === 404 ? 'weg' : 'fehler']; } catch { return [id, 'fehler']; } }))
      .then((e) => { if (on) { setData(Object.fromEntries(e)); setReady(true); } });
    return () => { on = false; };
  }, [saved]);
  if (!ready) return <p role="status">Merkliste wird geladen …</p>;
  if (!saved.length) return <div className="hinweis"><h2>Noch nichts gemerkt.</h2><p>Tippen Sie bei einem Fahrzeug auf das Herz. Hier vergleichen Sie Ihre Auswahl dann nebeneinander.</p><p><Link href="/fahrzeuge" className="knopf gold">Fahrzeuge ansehen</Link></p></div>;
  const cars = saved.map((id) => data[id]).filter((v): v is V => typeof v === 'object'); const gone = saved.filter((id) => data[id] === 'weg');
  return (
    <>
      {saved.some((id) => data[id] === 'fehler') && <div className="hinweis fehler" role="alert"><p>Einige Fahrzeuge laden gerade nicht. Bitte versuchen Sie es gleich noch einmal oder rufen Sie an: {business.mobile.display}</p></div>}
      {gone.length > 0 && <p>{gone.length === 1 ? 'Ein gemerktes Fahrzeug ist' : `${gone.length} gemerkte Fahrzeuge sind`} nicht mehr im Bestand. <button type="button" className="textknopf" onClick={() => gone.forEach(toggleSaved)}>Aus der Liste nehmen</button></p>}
      {cars.length > 0 && <div className="vergleich" tabIndex={0} role="region" aria-label="Fahrzeugvergleich, seitlich scrollbar"><table>
        <thead><tr><td />{cars.map((v) => <th key={v.id} scope="col"><Link href={new URL(v.url).pathname}><span className="bild"><CarImage src={v.images[0]} alt="" sizes="260px" /></span>{v.title}</Link></th>)}</tr></thead>
        <tbody>{rows.filter(([, get]) => cars.some((v) => get(v))).map(([label, get]) => <tr key={label}><th scope="row">{label}</th>{cars.map((v) => <td key={v.id} className={label === 'Preis' ? 'preis' : undefined}>{get(v) ?? <span className="klein">keine Angabe</span>}</td>)}</tr>)}
          <tr><td />{cars.map((v) => <td key={v.id}><button type="button" className="textknopf" onClick={() => toggleSaved(v.id)} aria-label={`${v.title} entfernen`}>Entfernen</button></td>)}</tr></tbody></table></div>}
    </>
  );
}
