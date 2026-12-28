'use client';
import { Pause, Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Cutout } from '@/lib/freisteller.ts';
import { CarImage } from './CarImage.tsx';
import { Reel } from './Motion.tsx';

export type StageCar = { href: string; title: string; model: string; facts: string; price: string; photo?: string; cut?: Cutout & { src: string } };

/**
 * Bühne der Startseite. Tags ein helles Studio, nachts ein Showroom mit Lichtrahmen und Modellname (Unterschied nur im CSS).
 * Die Autos fahren vorwärts herein und hinaus. Der Fortschrittsbalken ist der Taktgeber (CSS-Animation);
 * bei „Bewegung reduzieren“ läuft er nicht, dann wechselt nur der Klick.
 */
export function Stage({ cars, children }: { cars: StageCar[]; children: React.ReactNode }) {
  const [now, setNow] = useState(0); const [before, setBefore] = useState(-1);
  const [ready, setReady] = useState(false); const [paused, setPaused] = useState(false); const [away, setAway] = useState(false);
  const box = useRef<HTMLElement>(null);
  const go = (i: number) => { if (i === now) return; setBefore(now); setNow(i); };
  const next = (now + 1) % cars.length;

  useEffect(() => {
    // Weitere Bilder erst laden, wenn die Seite steht: das erste Auto soll schnell da sein.
    const t = setTimeout(() => setReady(true), 1500);
    const o = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: .25 }); if (box.current) o.observe(box.current);
    return () => { clearTimeout(t); o.disconnect(); };
  }, []);
  // Das Auto folgt der Maus ein paar Pixel, der Modellname dahinter läuft gegen.
  const tilt = (e: React.PointerEvent<HTMLElement>) => { if (e.pointerType === 'mouse') e.currentTarget.style.setProperty('--maus', String((e.clientX / innerWidth - .5) * 2)); };

  const car = cars[now];
  return (
    <section className="buehne" ref={box} onPointerMove={tilt} data-pause={paused || away || !ready || undefined} data-gewechselt={before >= 0 || undefined}>
      <div className="buehne-text">{children}</div>
      {car && <>
        <div className="buehne-schau">
          <span className="rahmen" aria-hidden />
          <span className="wort" key={car.href} style={{ '--n': Math.max(4, car.model.length) } as React.CSSProperties} aria-hidden>{[...car.model].map((c, i) => <i key={i} style={{ '--i': i } as React.CSSProperties}>{c === ' ' ? '\u00a0' : c}</i>)}</span>
          {cars.map((c, i) => (i === now || i === before || (ready && i === next)) && (
            <div key={c.href} className="dia" data-lage={i === now ? 'vorn' : i === before ? 'hinten' : 'bereit'} data-blick={c.cut?.blick ?? 'links'}>
              {c.cut ? <div className="wagen" style={{ '--form': (c.cut.width / c.cut.height).toFixed(2) } as React.CSSProperties}><Image src={c.cut.src} width={c.cut.width} height={c.cut.height} alt={i === now ? c.title : ''} quality={70} sizes="(min-width: 900px) 56vw, 98vw" {...(i === 0 ? { preload: true, fetchPriority: 'high' as const } : {})} /><i className="scheinwerfer" style={{ left: `${c.cut.licht[0]}%`, top: `${c.cut.licht[1]}%` }} aria-hidden /></div>
                : <div className="wagen foto"><CarImage src={c.photo} alt={i === now ? c.title : ''} priority={i === 0} sizes="(min-width: 900px) 56vw, 98vw" /></div>}
            </div>))}
        </div>
        <div className="buehne-schild rand" key={car.href}>
          <p className="schild-name"><strong>{car.title}</strong><small>{car.facts}</small></p>
          <b className="schild-preis"><Reel text={car.price} /></b>
          <div className="schild-knoepfe"><Link className="knopf haupt" href={car.href}>Dieses Auto ansehen</Link><Link className="knopf umriss" href={`${car.href}#anfrage`}>Probefahrt anfragen</Link></div>
        </div>
      </>}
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
