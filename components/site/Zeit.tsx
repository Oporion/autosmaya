'use client';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';

type Ansicht = 'tag' | 'nacht';
const KEY = 'ansicht';
const read = (): Ansicht => (document.documentElement.dataset.zeit === 'nacht' ? 'nacht' : 'tag');
const subscribe = (fn: () => void) => { const o = new MutationObserver(fn); o.observe(document.documentElement, { attributeFilter: ['data-zeit'] }); return () => o.disconnect(); };
const set = (z: Ansicht) => { document.documentElement.dataset.zeit = z; document.querySelector('meta[name=theme-color]')?.setAttribute('content', z === 'nacht' ? '#08080a' : '#ffffff'); };

/** Sonne/Mond-Knopf. Von selbst wechselt die Ansicht nach der Uhrzeit in Dortmund, eine Wahl von Hand gilt bis zum Schließen des Tabs. */
export function ZeitKnopf() {
  const now = useSyncExternalStore(subscribe, read, () => 'tag' as Ansicht); const next = now === 'tag' ? 'nacht' : 'tag';
  useEffect(() => {
    set(read());
    const t = setInterval(() => { let own = null; try { own = sessionStorage.getItem(KEY); } catch { /* Speicher gesperrt */ } const auto = window.zeitJetzt?.(); if (!own && auto && auto !== read()) set(auto); }, 60_000);
    return () => clearInterval(t);
  }, []);
  const change = (e: React.MouseEvent<HTMLButtonElement>) => {
    try { sessionStorage.setItem(KEY, next); } catch { /* Speicher gesperrt */ }
    const root = document.documentElement;
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return set(next);
    // Das neue Licht breitet sich vom Knopf aus über die Seite aus.
    const r = e.currentTarget.getBoundingClientRect(); const [x, y] = [r.left + r.width / 2, r.top + r.height / 2]; const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.dataset.umschalten = ''; const t = document.startViewTransition(() => set(next));
    t.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 800, easing: 'cubic-bezier(.5, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    void t.finished.finally(() => { delete root.dataset.umschalten; });
  };
  return <button type="button" className="zeit-knopf" onClick={change} aria-label={next === 'nacht' ? 'Nachtansicht einschalten' : 'Tagansicht einschalten'}><Moon className="nur-tag" size={20} aria-hidden /><Sun className="nur-nacht" size={20} aria-hidden /></button>;
}
declare global { interface Window { zeitJetzt?: () => Ansicht } }
