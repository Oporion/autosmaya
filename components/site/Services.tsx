import { services } from '@/lib/content.ts';

export const Services = ({ heading: H = 'h3' }: { heading?: 'h2' | 'h3' }) => (
  <ul className="leistungen">{services.map((s) => <li key={s.id} id={s.id}><H>{s.title}</H><p>{s.text}</p>{'note' in s && <p className="warnung">{s.note}</p>}</li>)}</ul>
);
