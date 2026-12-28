'use client';
import { Heart, Share2 } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { business } from '@/lib/business.ts';
import { toggleSaved, useSaved } from '@/lib/client/saved.ts';
import { track } from '@/lib/client/track.ts';
import type { EventName } from '@/lib/events.ts';

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname(); const active = path === href || path.startsWith(`${href}/`);
  return <Link href={href} aria-current={active ? 'page' : undefined}>{children}</Link>;
}

export function SavedLink() {
  const n = useSaved().length;
  return <NavLink href="/merkliste">Merkliste{n > 0 && <span className="zahl" aria-label={`${n} Fahrzeuge gemerkt`}>{n}</span>}</NavLink>;
}

/** Zählt Klicks auf Links mit data-ereignis und schließt das Mobilmenü nach der Auswahl. */
export function Listener() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLElement>('a, [data-ereignis]'); if (!a) return;
      if (a.dataset.ereignis) track(a.dataset.ereignis as EventName, a.dataset.fahrzeug);
      const menu = a.closest<HTMLElement>('#menue'); if (menu?.matches(':popover-open')) menu.hidePopover();
    };
    // Fotos aus mobile.de verschwinden, wenn das Inserat dort gelöscht wird. Dann bleibt die Fläche leer statt eines kaputten Symbols.
    const hide = (img: HTMLImageElement) => { if (img.closest('.bild, .galerie-streifen')) img.style.visibility = 'hidden'; };
    const onError = (e: Event) => { if (e.target instanceof HTMLImageElement) hide(e.target); };
    document.querySelectorAll('img').forEach((i) => { if (i.complete && i.currentSrc && !i.naturalWidth) hide(i); });
    document.addEventListener('click', onClick); document.addEventListener('error', onError, true);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('error', onError, true); };
  }, []);
  return null;
}
export function Track({ name, fahrzeug }: { name: EventName; fahrzeug?: string }) {
  useEffect(() => track(name, fahrzeug), [name, fahrzeug]); return null;
}

export function SaveButton({ id, title, label }: { id: string; title: string; label?: boolean }) {
  const saved = useSaved().includes(id);
  return (
    <button type="button" className={label ? 'knopf leise' : 'merken'} aria-pressed={saved} aria-label={label ? undefined : `${title} merken`}
      onClick={() => { if (toggleSaved(id)) track('merken', id); }}>
      <Heart size={20} fill={saved ? 'currentColor' : 'none'} aria-hidden />{label && (saved ? 'Gemerkt' : 'Merken')}
    </button>
  );
}

export function ShareButton({ id, title }: { id: string; title: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="knopf leise" onClick={async () => {
      track('teilen', id); const url = location.origin + location.pathname;
      try { if (navigator.share) await navigator.share({ title, url }); else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); } } catch { /* abgebrochen */ }
    }}><Share2 size={20} aria-hidden /><span aria-live="polite">{copied ? 'Link kopiert' : 'Teilen'}</span></button>
  );
}

const DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
/** Heutige Öffnungszeit laut Unternehmensdaten, nach dem Laden berechnet (Seiten sind zwischengespeichert). */
export function Today() {
  const [text, setText] = useState('');
  useEffect(() => {
    const day = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' })).getDay();
    const h = business.hours.find((x) => (x.days as readonly number[]).includes(day || 7));
    setText(h ? `Heute, ${DAYS[day]}: ${Number(h.opens.slice(0, 2))}–${Number(h.closes.slice(0, 2))} Uhr` : `Heute, ${DAYS[day]}: geschlossen`);
  }, []);
  return <p className="heute">{text || '\u00a0'}</p>;
}
