import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { Calendar, Cog, Fuel, Gauge, MessageCircle, Phone, Zap } from 'lucide-react';
import { SaveButton, ShareButton, Track } from '@/components/site/client.tsx';
import { Gallery } from '@/components/site/Gallery.tsx';
import { InquiryForm } from '@/components/site/InquiryForm.tsx';
import { JsonLd } from '@/components/site/JsonLd.tsx';
import { VehicleGrid } from '@/components/site/VehicleCard.tsx';
import { address, business, CREDIT_WARNING, SITE_URL, whatsappUrl } from '@/lib/business.ts';
import { breadcrumbs, vehicleSchema } from '@/lib/jsonld.ts';
import { pageMeta } from '@/lib/meta.ts';
import { available, findBySlug, getStock } from '@/lib/stock.ts';
import { carSentence, formatDate, formatKm, formatPrice, isIndexable, similarTo, type Fact } from '@/lib/vehicle.ts';

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => available(await getStock()).map((v) => ({ slug: v.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await findBySlug((await params).slug); if (!v) return { title: 'Fahrzeug nicht gefunden', robots: { index: false } };
  const sold = v.status === 'sold';
  return pageMeta(v.path, `${v.title} ${v.year}${sold ? ', verkauft' : ` für ${formatPrice(v.price)}`}`,
    `${v.title}, Erstzulassung ${v.year}, ${formatKm(v.mileage)}${v.fuel ? `, ${v.fuel}` : ''}${v.gearbox ? `, ${v.gearbox}` : ''}. ${sold ? 'Verkauft. Ähnliche Fahrzeuge' : 'Fotos, Daten und Probefahrt'} bei Autosmaya in Dortmund.`,
    isIndexable(v) ? {} : { robots: { index: false, follow: true } }, v.images[0]);
}

const Table = ({ rows }: { rows: Fact[] }) => <dl className="daten">{rows.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>;

export default async function Page({ params }: Props) {
  const { slug } = await params; const v = await findBySlug(slug); if (!v) notFound();
  if (slug !== v.slug) permanentRedirect(v.path);
  const { vehicles } = await getStock(); const id = v.id.slice(0, 8); const sold = v.status === 'sold'; const similar = similarTo(v, vehicles);
  const wa = whatsappUrl(`Hallo, ich interessiere mich für den ${v.title} (${v.year}, ${formatPrice(v.price)}), Fahrzeugnummer ${id}: ${SITE_URL}${v.path}?utm_source=whatsapp`);
  return (
    <article className="fahrzeug">
      <nav className="pfad rand" aria-label="Brotkrumen"><Link href="/fahrzeuge">Fahrzeuge</Link><Link href={`/fahrzeuge?marke=${encodeURIComponent(v.brand)}`}>{v.brand}</Link></nav>
      <div className="fahrzeug-oben rand">
        <Gallery images={v.images} title={v.title} name={`fahrzeug-${id}`} />
        <div className="angebot">
          <h1><span className="marke">{v.brand}</span> {v.model}</h1>
          <ul className="eckdaten">{([[Calendar, `Erstzulassung ${v.year}`], [Gauge, formatKm(v.mileage)], [Zap, v.ps && `${v.kw} kW (${v.ps} PS)`], [Fuel, v.fuel], [Cog, v.gearbox]] as const).filter(([, t]) => t).slice(0, 4).map(([Icon, t]) => <li key={t}><Icon size={20} aria-hidden />{t}</li>)}</ul>
          {sold ? <div className="hinweis"><h2>Dieses Fahrzeug ist verkauft.</h2><p>{similar.length > 0 ? <><a href="#aehnlich">Ähnliche Fahrzeuge</a> stehen weiter unten.</> : <Link href="/fahrzeuge">Zum aktuellen Bestand</Link>}</p></div> : <>
            <p className="preis">{formatPrice(v.price)}</p><p className="klein">{v.taxNote}</p>
            <div className="knoepfe voll"><a className="knopf gold" href="#anfrage">Probefahrt anfragen</a><a className="knopf umriss" href={wa} target="_blank" rel="noopener" data-ereignis="whatsapp" data-fahrzeug={id}><MessageCircle size={20} aria-hidden />WhatsApp</a><a className="knopf umriss" href={`tel:${business.mobile.e164}`} data-ereignis="anruf" data-fahrzeug={id}><Phone size={20} aria-hidden />{business.mobile.display}</a></div>
          </>}
          <div className="knoepfe klein-knoepfe"><SaveButton id={id} title={v.title} label /><ShareButton id={id} title={v.title} /></div>
          <p className="klein">Steht in: {address}<br />Fahrzeugnummer {id}, Daten vom {formatDate(v.updatedAt)}</p>
        </div>
      </div>
      <div className="rand fahrzeug-unten">
        <section><h2>Daten</h2><div className="daten-block"><p>{carSentence(v, `${business.name} in ${business.city}`)}</p><Table rows={v.facts} /></div></section>
        <section><h2>Zustand</h2>{v.condition.length > 0 && <Table rows={v.condition} />}
          {!v.damaged && <p>Fragen Sie uns nach Vorschäden, Gebrauchsspuren und Unterlagen. Was wir zum Fahrzeug wissen, zeigen wir Ihnen vor dem Kauf.</p>}</section>
        {v.defects.length > 0 && <section><h2>Bekannte Mängel und Gebrauchsspuren</h2><ul className="maengel">{v.defects.map((d) => <li key={d}>{d}</li>)}</ul></section>}
        {v.features.length > 0 && <section><h2>Ausstattung</h2><div><ul className="ausstattung">{v.features.slice(0, 24).map((f) => <li key={f}>{f}</li>)}</ul>
          {v.features.length > 24 && <details className="mehr"><summary>{v.features.length - 24} weitere anzeigen</summary><ul className="ausstattung">{v.features.slice(24).map((f) => <li key={f}>{f}</li>)}</ul></details>}</div></section>}
        {v.description && <section><h2>Beschreibung</h2><div className="freitext">{v.description}</div></section>}
        {!sold && <section id="anfrage" className="anfrage"><div><h2>Anfrage zum {v.title}</h2><p>Probefahrt, Besichtigung oder eine Frage: Wir melden uns bei Ihnen.</p><p className="klein">Finanzierung ist über Partner möglich. <strong className="warnung">{CREDIT_WARNING}</strong></p></div>
          <InquiryForm kinds={['probefahrt', 'frage', 'inzahlungnahme', 'finanzierung', 'rueckruf']} vehicle={{ id, title: v.title }} /></section>}
      </div>
      {similar.length > 0 && <section className="rand abschnitt" id="aehnlich"><h2>Ähnliche Fahrzeuge</h2><VehicleGrid vehicles={similar} /></section>}
      {!sold && <div className="kontaktleiste"><a className="knopf umriss" href={`tel:${business.mobile.e164}`} data-ereignis="anruf" data-fahrzeug={id}><Phone size={20} aria-hidden />Anrufen</a><a className="knopf umriss" href={wa} target="_blank" rel="noopener" data-ereignis="whatsapp" data-fahrzeug={id}><MessageCircle size={20} aria-hidden />WhatsApp</a><a className="knopf gold" href="#anfrage">Anfragen</a></div>}
      <Track name="fahrzeug" fahrzeug={id} /><JsonLd data={vehicleSchema(v)} /><JsonLd data={breadcrumbs([['Startseite', '/'], ['Fahrzeuge', '/fahrzeuge'], [v.title, v.path]])} />
    </article>
  );
}
