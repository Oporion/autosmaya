import { legal } from '@/lib/legal.ts';
import { pageMeta } from '@/lib/meta.ts';
import { formatDate } from '@/lib/vehicle.ts';

export const legalMeta = (k: keyof typeof legal) => pageMeta(`/${k}`, legal[k].title, legal[k].description);
export function Legal({ page }: { page: keyof typeof legal }) {
  const l = legal[page];
  return <div className="rand seite recht"><h1>{l.title}</h1>{l.sections.map((s) => <section key={s.title}><h2>{s.title}</h2>{s.paragraphs.map((p) => <p key={p}>{p}</p>)}</section>)}<p className="klein">Stand: {formatDate(l.updated)}</p></div>;
}
