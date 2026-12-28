'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/client/supabase.ts';
import { OUTCOMES } from './InquiryExtras.tsx';

type Count = { name: string; car: string; source: string; n: number };
type Lead = { source: string | null; outcome: string | null; subject: string | null };
const LABELS: Record<string, string> = { liste: 'Übersicht geöffnet', suche: 'Suche benutzt', fahrzeug: 'Fahrzeugseite geöffnet', merken: 'Fahrzeug gemerkt', teilen: 'Fahrzeug geteilt', anruf: 'Telefonnummer angetippt', whatsapp: 'WhatsApp angetippt', email: 'E-Mail angetippt', route: 'Route geöffnet', formular_begonnen: 'Formular begonnen', formular_gesendet: 'Formular gesendet' };
const sum = <T,>(rows: T[], key: (r: T) => string, n: (r: T) => number) => Object.entries(rows.reduce<Record<string, number>>((a, r) => { const k = key(r); a[k] = (a[k] ?? 0) + n(r); return a; }, {})).sort((a, b) => b[1] - a[1]);

function Table({ title, rows, hint }: { title: string; rows: [string, number][]; hint?: string }) {
  return <section className="bg-white/[0.03] rounded-xl p-5 border border-white/[0.08]"><h3 className="text-white font-bold mb-1">{title}</h3>{hint && <p className="text-white/60 text-xs mb-3">{hint}</p>}
    {rows.length ? <table className="w-full text-sm"><tbody>{rows.map(([k, n]) => <tr key={k} className="border-t border-white/[0.08]"><td className="py-2 text-white/80">{k}</td><td className="py-2 text-right text-white font-semibold tabular-nums">{n.toLocaleString('de-DE')}</td></tr>)}</tbody></table> : <p className="text-white/60 text-sm">Noch keine Daten.</p>}</section>;
}

export default function Analytics({ cars }: { cars: { id: string; brand: string; model: string }[] }) {
  const [days, setDays] = useState(30); const [counts, setCounts] = useState<Count[]>([]); const [leads, setLeads] = useState<Lead[]>([]); const [error, setError] = useState('');
  useEffect(() => {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    void Promise.all([supabase.from('event_counts').select('name,car,source,n').gte('day', since.slice(0, 10)).limit(10000), supabase.from('inquiries').select('source,outcome,subject').gte('created_at', since).limit(10000)]).then(([c, l]) => {
      setError(c.error || l.error ? 'Auswertung nicht verfügbar. Vermutlich ist die Datenbank-Migration noch nicht eingespielt (README, Abschnitt Datenbank).' : ''); setCounts((c.data as Count[]) ?? []); setLeads((l.data as Lead[]) ?? []);
    });
  }, [days]);
  const name = (id: string) => { const c = cars.find((x) => x.id.startsWith(id)); return c ? `${c.brand} ${c.model}` : id; };
  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center gap-4"><h2 className="text-xl font-bold text-white">Auswertung</h2><select aria-label="Zeitraum" value={days} onChange={(e) => setDays(Number(e.target.value))} className="bg-[#1a1c25] text-white px-3 py-2 rounded-lg border border-white/20"><option value={7}>7 Tage</option><option value={30}>30 Tage</option><option value={90}>90 Tage</option></select></div>
      {error && <p role="alert" className="text-amber-300 text-sm">{error}</p>}
      <div className="grid md:grid-cols-2 gap-5">
        <Table title="Was auf der Website passiert" hint="Anonyme Zählung. Aufrufe, keine Personen." rows={sum(counts, (c) => LABELS[c.name] ?? c.name, (c) => c.n)} />
        <Table title="Anfragen nach Herkunft" rows={sum(leads, (l) => l.source ?? 'Unbekannt', () => 1)} />
        <Table title="Meistgesehene Fahrzeuge" rows={sum(counts.filter((c) => c.name === 'fahrzeug' && c.car), (c) => name(c.car), (c) => c.n).slice(0, 10)} />
        <Table title="Ergebnis der Anfragen" hint="Unter „Anfragen“ bei jeder Anfrage eintragen." rows={sum(leads, (l) => (l.outcome ? OUTCOMES[l.outcome] ?? l.outcome : 'Noch offen'), () => 1)} />
      </div>
    </div>
  );
}
