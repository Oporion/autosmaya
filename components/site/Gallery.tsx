'use client';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useRef, useState, ViewTransition } from 'react';
import { CarImage } from './CarImage.tsx';

export function Gallery({ images, title, name }: { images: string[]; title: string; name: string }) {
  const [index, setIndex] = useState(0); const strip = useRef<HTMLDivElement>(null); const dialog = useRef<HTMLDialogElement>(null);
  const n = images.length;
  const go = (i: number) => {
    const to = (i + n) % n; setIndex(to); const el = strip.current;
    el?.scrollTo({ left: to * el.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const alt = (i: number) => `${title}, Foto ${i + 1} von ${n}`;
  if (!n) return <div className="bild galerie-leer"><CarImage alt="" sizes="100vw" /></div>;
  return (
    <section className="galerie" aria-label="Fotos">
      <div className="galerie-buehne">
        <ViewTransition name={name}>
          <div className="galerie-streifen" ref={strip} tabIndex={0} role="group" aria-label={`Fotos, ${index + 1} von ${n}`}
            onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); } }}
            onScroll={(e) => { const el = e.currentTarget; const i = Math.round(el.scrollLeft / el.clientWidth); if (i !== index && Math.abs(el.scrollLeft - i * el.clientWidth) < 4) setIndex(i); }}>
            {images.map((src, i) => <button type="button" className="bild" key={src + i} tabIndex={-1} aria-label={`${alt(i)} groß ansehen`} onClick={() => dialog.current?.showModal()}>
              <CarImage src={src} alt={alt(i)} priority={i === 0} sizes="(min-width: 1000px) 62vw, 100vw" /></button>)}
          </div>
        </ViewTransition>
        {n > 1 && <><button type="button" className="pfeil links" onClick={() => go(index - 1)} aria-label="Vorheriges Foto"><ChevronLeft aria-hidden /></button>
          <button type="button" className="pfeil rechts" onClick={() => go(index + 1)} aria-label="Nächstes Foto"><ChevronRight aria-hidden /></button>
          <span className="galerie-zahl" aria-hidden>{index + 1} / {n}</span></>}
      </div>
      {n > 1 && <ul className="galerie-vorschau">{images.map((src, i) => <li key={src + i}><button type="button" className="bild" aria-current={i === index} aria-label={alt(i)} onClick={() => go(i)}><CarImage src={src} alt="" sizes="128px" /></button></li>)}</ul>}
      <dialog ref={dialog} className="vollbild" aria-label={`Fotos von ${title}`} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') go(index + 1); if (e.key === 'ArrowLeft') go(index - 1); }}>
        <button type="button" className="vollbild-zu" onClick={() => dialog.current?.close()} aria-label="Schließen"><X aria-hidden /></button>
        <div className="vollbild-bild"><CarImage src={images[index]} alt={alt(index)} sizes="100vw" /></div>
        {n > 1 && <div className="vollbild-leiste"><button type="button" onClick={() => go(index - 1)} aria-label="Vorheriges Foto"><ChevronLeft aria-hidden /></button><span>{index + 1} / {n}</span><button type="button" onClick={() => go(index + 1)} aria-label="Nächstes Foto"><ChevronRight aria-hidden /></button></div>}
      </dialog>
    </section>
  );
}
