import Link from 'next/link';
import type { Faq } from '@/lib/content.ts';

export const FaqList = ({ items, more }: { items: Faq[]; more?: boolean }) => (
  <div className="fragen">{items.map((f) => <details key={f.id} id={f.id} name="fragen"><summary>{f.question}</summary><p>{f.answer}</p></details>)}
    {more && <p><Link href="/haeufige-fragen">Alle Fragen und Antworten</Link></p>}</div>
);
