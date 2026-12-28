/** Bewegung ohne JavaScript: alles hängt am Scrollen (CSS view()-Zeitachse). Kann der Browser das nicht, steht der Inhalt einfach da. */
export const WordReveal = ({ text }: { text: string }) => {
  const words = text.split(' ');
  return <p className="worte">{words.map((w, i) => <span key={i} style={{ '--i': i / words.length } as React.CSSProperties}>{w} </span>)}</p>;
};

/** Preis, dessen Ziffern wie ein Zählwerk einrollen. Die Ziffernrolle steckt im CSS, im HTML steht nur der echte Preis. */
export const Reel = ({ text }: { text: string }) => (
  <><span className="unsichtbar">{text}</span><span className="rolle" aria-hidden>{[...text].map((c, i) => /\d/.test(c) ? <i key={i} style={{ '--z': Number(c), '--i': i } as React.CSSProperties} /> : <s key={i} data-z={c} />)}</span></>
);

/** Laufband aus den Marken, die wirklich im Bestand stehen. Läuft nur beim Scrollen, daher keine Pausentaste nötig. Reiner Schmuck. */
export const BrandBand = ({ brands }: { brands: string[] }) => {
  if (!brands.length) return null;
  const row = Array.from({ length: Math.ceil(10 / brands.length) }, () => brands).flat();
  return <div className="band" aria-hidden><div>{row.map((b, i) => <span key={i}>{b}<i /></span>)}</div></div>;
};
