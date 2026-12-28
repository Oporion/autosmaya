'use client';
import { business } from '@/lib/business.ts';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="rand seite"><h1>Diese Seite lädt gerade nicht.</h1><p>Das liegt an unserer Technik. Sie erreichen uns unter <a href={`tel:${business.mobile.e164}`}>{business.mobile.display}</a>.</p><button type="button" className="knopf gold" onClick={reset}>Noch einmal versuchen</button></div>;
}
