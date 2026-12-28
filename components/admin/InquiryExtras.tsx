'use client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '@/lib/client/supabase.ts';

export const OUTCOMES: Record<string, string> = { qualifiziert: 'Ernsthaftes Interesse', termin: 'Termin vereinbart', verkauft: 'Auto verkauft', angekauft: 'Auto angekauft', verloren: 'Kein Abschluss' };
type Inquiry = { id: string; phone?: string | null; email?: string | null; subject?: string | null; photos?: string[] | null; outcome?: string | null; source?: string | null };

/** Antworten mit einem Klick, Ankauffotos und Ergebnis der Anfrage. Alte Anfragen ohne diese Spalten funktionieren weiter. */
export default function InquiryExtras({ inquiry, onChange }: { inquiry: Inquiry; onChange: (patch: Partial<Inquiry>) => void }) {
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => {
    if (inquiry.photos?.length) void supabase.storage.from('ankauf-fotos').createSignedUrls(inquiry.photos, 3600).then(({ data }) => setUrls((data ?? []).flatMap((d) => (d.signedUrl ? [d.signedUrl] : []))));
  }, [inquiry.photos]);
  const save = async (outcome: string) => {
    const { error } = await supabase.from('inquiries').update({ outcome: outcome || null }).eq('id', inquiry.id);
    if (error) toast.error('Ergebnis nicht gespeichert. Ist die Datenbank-Migration eingespielt?'); else { onChange({ outcome }); toast.success('Ergebnis gespeichert'); }
  };
  const digits = inquiry.phone?.replace(/[^\d+]/g, '').replace(/^0(?=[1-9])/, '+49').replace(/^00/, '+');
  const link = 'px-4 py-2 rounded-lg text-sm font-medium border border-white/20 text-white hover:bg-white/10';
  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap gap-2">
        {digits && <a className={link} href={`tel:${digits}`}>Anrufen</a>}
        {digits && <a className={link} href={`https://wa.me/${digits.replace('+', '')}`} target="_blank" rel="noopener">WhatsApp</a>}
        {inquiry.email && <a className={link} href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Ihre Anfrage: ${inquiry.subject ?? ''}`)}`}>E-Mail</a>}
      </div>
      {urls.length > 0 && <div className="grid grid-cols-3 gap-2">{urls.map((u, i) => <a key={u} href={u} target="_blank" rel="noopener">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={u} alt={`Kundenfoto ${i + 1}`} className="w-full aspect-[4/3] object-cover rounded" /></a>)}</div>}
      {'outcome' in inquiry && <label className="block text-sm text-white/70">Was ist daraus geworden?
        <select value={inquiry.outcome ?? ''} onChange={(e) => void save(e.target.value)} className="mt-1 w-full bg-[#1a1c25] text-white px-3 py-2 rounded-lg border border-white/20"><option value="">Noch offen</option>{Object.entries(OUTCOMES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>}
      {inquiry.source && <p className="text-white/60 text-xs">Herkunft: {inquiry.source}</p>}
    </div>
  );
}
