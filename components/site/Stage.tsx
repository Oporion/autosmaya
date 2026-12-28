'use client';
import { ArrowRight, Pause, Play } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CarImage } from './CarImage.tsx';
import { Reel } from './Motion.tsx';

export type StageCar = { href: string; title: string; facts: string; price: string; image: string };

/**
 * Bühne der Startseite: echte Fahrzeuge wechseln mit der Schräge aus dem Logo.
 * Der Fortschrittsbalken ist der Taktgeber (CSS-Animation). Bei „Bewegung reduzieren“ läuft er nicht, dann wechselt nur der Klick.
 */
export function Stage({ cars, children }: { cars: StageCar[]; children: React.ReactNode }) {
  const [now, setNow] = useState(0); const [before, setBefore] = useState(-1);
  const [ready, setReady] = useState(false); const [paused, setPaused] = useState(false); const [away, setAway] = useState(false);
  const box = useRef<HTMLElement>(null);
  const go = (i: number) => { if (i === now) return; setBefore(now); setNow(i); };
  const next = (now + 1) % cars.length;

  useEffect(() => {
    // Weitere Fotos erst laden, wenn die Seite steht: das erste Bild soll schnell da sein.
    const t = setTimeout(() => setReady(true), 1500);
    const o = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: .25 }); if (box.current) o.observe(box.current);
    return () => { clearTimeout(t); o.disconnect(); };
  }, []);

  const car = cars[now];
  return (
    <section className="buehne" ref={box} data-pause={paused || away || !ready || undefined} data-gewechselt={before >= 0 || undefined}>
      <div className="buehne-text">{children}</div>
      {car && <div className="buehne-bild">
        {cars.map((c, i) => (i === now || i === before || (ready && i === next)) && (
          <div key={c.href} className="dia" data-lage={i === now ? 'vorn' : i === before ? 'hinten' : 'bereit'}>
            <div className="dia-innen"><CarImage src={c.image} alt={i === now ? c.title : ''} priority={i === 0} sizes="(min-width: 900px) 62vw, 100vw" /></div>
          </div>))}
        <span className="schnitt" key={now} aria-hidden />
        <Link href={car.href} className="buehne-schild" key={car.href}><span><strong>{car.title}</strong><small>{car.facts}</small></span><b><Reel text={car.price} /></b><ArrowRight size={20} aria-hidden /></Link>
      </div>}
      {cars.length > 1 && <div className="buehne-wahl rand">
        <ul aria-label="Fahrzeug auswählen">{cars.map((c, i) => (
          <li key={c.href}><button type="button" aria-pressed={i === now} onClick={() => go(i)}>
            <span className="takt" aria-hidden>{i === now && <i onAnimationEnd={() => go(next)} />}</span>
            <span className="wahl-name">{c.title}</span><span className="wahl-preis">{c.price}</span></button></li>))}</ul>
        <button type="button" className="buehne-pause" onClick={() => setPaused(!paused)} aria-label={paused ? 'Wechsel fortsetzen' : 'Wechsel anhalten'}>{paused ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}</button>
      </div>}
    </section>
  );
}
