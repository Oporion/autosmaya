'use client';
import { SlidersHorizontal, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useTransition } from 'react';
import { track } from '@/lib/client/track.ts';
import { FUELS, GEARBOXES, SORTS, type Filters } from '@/lib/search.ts';

const n = new Intl.NumberFormat('de-DE');
const PRICES = [5000, 7500, 10000, 12500, 15000, 20000, 25000, 30000, 40000, 50000, 75000];
const KMS = [25000, 50000, 75000, 100000, 125000, 150000, 200000];
const PS = [75, 100, 150, 200, 250, 300, 400];
const withCurrent = (list: number[], v?: number) => (v && !list.includes(v) ? [...list, v].sort((a, b) => a - b) : list);

/** Funktioniert ohne JavaScript als normales GET-Formular; mit JavaScript wirkt jede Auswahl sofort, im mobilen Filterfenster gesammelt über den Knopf. */
export function FilterForm({ filters: f, brands, active }: { filters: Filters; brands: [string, number][]; active: number }) {
  const router = useRouter(); const form = useRef<HTMLFormElement>(null); const sheet = useRef<HTMLDivElement>(null); const [pending, start] = useTransition();
  const year = new Date().getFullYear(); const years = Array.from({ length: 20 }, (_, i) => year - i);
  const apply = () => {
    const p = new URLSearchParams();
    for (const [k, v] of new FormData(form.current!)) if (v && !(k === 'sort' && v === 'neu')) p.set(k, String(v));
    if (p.has('q')) track('suche');
    if (sheet.current?.matches(':popover-open')) sheet.current.hidePopover();
    start(() => router.replace(`/fahrzeuge${p.size ? `?${p}` : ''}`, { scroll: false }));
  };
  const knownBrand = !f.marke || brands.some(([b]) => b.toLowerCase() === f.marke!.toLowerCase());
  const select = (name: string, label: string, value: string | number | undefined, all: string, options: [string | number, string][]) => (
    <div className="feld"><label htmlFor={`f-${name}`}>{label}</label><select id={`f-${name}`} name={name} defaultValue={value ?? ''}><option value="">{all}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
  );
  return (
    <form ref={form} action="/fahrzeuge" method="get" role="search" aria-label="Fahrzeuge filtern" aria-busy={pending} className="suche-leiste" data-laedt={pending || undefined}
      onSubmit={(e) => { e.preventDefault(); apply(); }} onChange={(e) => { if ((e.target as HTMLElement).tagName === 'SELECT' && !sheet.current?.matches(':popover-open')) apply(); }}>
      <div className="suchfeld"><input type="search" name="q" aria-label="Suche in eigenen Worten" placeholder="z. B. Automatik bis 12.000 €" enterKeyHint="search" maxLength={120} /><button type="submit" className="knopf gold">Suchen</button></div>
      <button type="button" className="knopf leise filter-auf" popoverTarget="filter"><SlidersHorizontal size={18} aria-hidden />Filter{active > 0 && ` (${active})`}</button>
      <div id="filter" popover="auto" ref={sheet}>
        <div className="filter-kopf"><strong>Filter</strong><button type="button" popoverTarget="filter" popoverTargetAction="hide" aria-label="Filter schließen"><X aria-hidden /></button></div>
        {f.modell && <input type="hidden" name="modell" value={f.modell} />}{f.preis_von && <input type="hidden" name="preis_von" value={f.preis_von} />}
        {select('marke', 'Marke', brands.find(([b]) => b.toLowerCase() === f.marke?.toLowerCase())?.[0] ?? f.marke, 'Alle', [...brands.map(([b, c]): [string, string] => [b, `${b} (${c})`]), ...(knownBrand ? [] : [[f.marke!, `${f.marke} (0)`] as [string, string]])])}
        {select('preis_bis', 'Preis bis', f.preis_bis, 'Egal', withCurrent(PRICES, f.preis_bis).map((x) => [x, `${n.format(x)} €`]))}
        {select('km_bis', 'Kilometer bis', f.km_bis, 'Egal', withCurrent(KMS, f.km_bis).map((x) => [x, `${n.format(x)} km`]))}
        {select('ez_ab', 'Erstzulassung ab', f.ez_ab, 'Egal', withCurrent(years, f.ez_ab).sort((a, b) => b - a).map((x) => [x, String(x)]))}
        {select('kraftstoff', 'Kraftstoff', f.kraftstoff, 'Alle', Object.entries(FUELS))}
        {select('getriebe', 'Getriebe', f.getriebe, 'Alle', Object.entries(GEARBOXES))}
        {select('ps_ab', 'Leistung ab', f.ps_ab, 'Egal', withCurrent(PS, f.ps_ab).map((x) => [x, `${x} PS`]))}
        <div className="feld"><label htmlFor="f-sort">Sortierung</label><select id="f-sort" name="sort" defaultValue={f.sort ?? 'neu'}>{Object.entries(SORTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <button type="submit" className="knopf gold filter-fertig">Fahrzeuge anzeigen</button>
      </div>
    </form>
  );
}
