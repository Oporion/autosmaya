'use client';
import { useState } from 'react';
import { CarImage } from './CarImage.tsx';

/** Foto der Karte. Mit der Maus blättert man durch die ersten Bilder, ohne die Seite zu öffnen. */
export function CardPhotos({ images, priority, sizes }: { images: string[]; priority?: boolean; sizes: string }) {
  const [at, setAt] = useState(-1); const set = images.slice(0, 5); const open = at >= 0 && set.length > 1;
  return (
    <div className="bild" onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); setAt(Math.min(set.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * set.length)))); }} onPointerLeave={() => setAt(-1)}>
      <CarImage src={images[0]} alt="" priority={priority} sizes={sizes} />
      {open && set.slice(1).map((src, i) => <span key={src} className="blatt" data-an={i + 1 === at || undefined}><CarImage src={src} alt="" sizes={sizes} /></span>)}
      {open && <span className="blatt-balken" aria-hidden>{set.map((s, i) => <i key={s} data-an={i === at || undefined} />)}</span>}
    </div>
  );
}
