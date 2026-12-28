/** Bewegung ohne JavaScript: alles hängt am Scrollen (CSS view()-Zeitachse). Kann der Browser das nicht, steht der Inhalt einfach da. */
export const WordReveal = ({ text }: { text: string }) => {
  const words = text.split(' ');
  return <p className="worte">{words.map((w, i) => <span key={i} style={{ '--i': i / words.length } as React.CSSProperties}>{w} </span>)}</p>;
};

/** Laufband aus den Marken, die wirklich im Bestand stehen. Läuft nur beim Scrollen, daher keine Pausentaste nötig. Reiner Schmuck. */
export const BrandBand = ({ brands }: { brands: string[] }) => {
  if (!brands.length) return null;
  const row = Array.from({ length: Math.ceil(10 / brands.length) }, () => brands).flat();
  return <div className="band" aria-hidden><div>{row.map((b, i) => <span key={i}>{b}<i /></span>)}</div></div>;
};
