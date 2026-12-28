'use client';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/** Waagerechte Reihe zum Wischen, mit Pfeilen für Maus und Tastatur. */
export function Rail({ head, label, children }: { head: React.ReactNode; label: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null); const [edge, setEdge] = useState({ start: true, end: false });
  const measure = () => { const l = list.current; if (l) setEdge({ start: l.scrollLeft < 8, end: l.scrollLeft + l.clientWidth > l.scrollWidth - 8 }); };
  useEffect(() => { measure(); addEventListener('resize', measure); return () => removeEventListener('resize', measure); }, []);
  const go = (d: number) => { const l = list.current; if (l) l.scrollBy({ left: d * (l.firstElementChild as HTMLElement).offsetWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
  return (
    <>
      <div className="kopfzeile rand">{head}<div className="reihe-pfeile"><button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Vorherige Fahrzeuge"><ArrowLeft aria-hidden /></button><button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Nächste Fahrzeuge"><ArrowRight aria-hidden /></button></div></div>
      <ul className="reihe" ref={list} onScroll={measure} tabIndex={0} aria-label={label}>{children}</ul>
    </>
  );
}
