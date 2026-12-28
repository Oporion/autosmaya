'use client';
import Image from 'next/image';
import { useState } from 'react';
import type { Cutout } from '@/lib/freisteller.ts';
import { CarImage } from './CarImage.tsx';

/** Bild der Karte: das freigestellte Auto, sonst das erste Foto. Mit der Maus blättert man durch die ersten Bilder, ohne die Seite zu öffnen. */
export function CardPhotos({ images, cut, priority, sizes }: { images: string[]; cut?: Cutout & { src: string }; priority?: boolean; sizes: string }) {
  const [at, setAt] = useState(-1); const set = images.slice(0, 5); const open = at >= 0 && set.length > 1;
  return (
    <div className="bild" data-frei={cut ? '' : undefined} onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); setAt(Math.min(set.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * set.length)))); }} onPointerLeave={() => setAt(-1)}>
      {cut ? <Image src={cut.src} width={cut.width} height={cut.height} alt="" quality={70} sizes={sizes} {...(priority ? { preload: true, fetchPriority: 'high' as const } : {})} /> : <CarImage src={images[0]} alt="" priority={priority} sizes={sizes} />}
      {open && set.slice(1).map((src, i) => <span key={src} className="blatt" data-an={i + 1 === at || undefined}><CarImage src={src} alt="" sizes={sizes} /></span>)}
      {open && <span className="blatt-balken" aria-hidden>{set.map((s, i) => <i key={s} data-an={i === at || undefined} />)}</span>}
    </div>
  );
}
