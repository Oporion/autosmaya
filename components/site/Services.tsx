import { services } from '@/lib/content.ts';

/** Kleine Bilder aus HTML, die sich beim Scrollen bewegen. Ohne Zahlen, damit nichts versprochen wird. */
const Picture = ({ id }: { id: string }) => (
  <div className={`motiv ${id}`} aria-hidden>
    {id === 'inzahlungnahme' && <><p><span>Kaufpreis</span></p><p><span>Rest</span><span>Ihr Auto</span></p></>}
    {id === 'finanzierung' && <><span>Sie</span><i /><span>Autosmaya</span><i /><span>Bank</span></>}
    {id === 'zulassung' && <p><b>D</b>{[...'DO NEU 1'].map((c, i) => <span key={i} style={{ '--i': i } as React.CSSProperties}>{c === ' ' ? '\u00a0' : c}</span>)}</p>}
  </div>
);
export const Services = ({ heading: H = 'h3' }: { heading?: 'h2' | 'h3' }) => (
  <ul className="leistungen">{services.map((s) => <li key={s.id} id={s.id}><Picture id={s.id} /><H>{s.title}</H><p>{s.text}</p>{'note' in s && <p className="warnung">{s.note}</p>}</li>)}</ul>
);
