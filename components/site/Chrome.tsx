import { Menu, Phone, X } from 'lucide-react';
import Link from 'next/link';
import { address, business, hoursText } from '@/lib/business.ts';
import { NavLink, SavedLink } from './client.tsx';
import { ZeitKnopf } from './Zeit.tsx';

/* eslint-disable @next/next/no-img-element */
export function Header() {
  return (
    <header className="kopf">
      <div className="kopf-zeile rand">
        <Link href="/" className="logo" aria-label="Autosmaya, zur Startseite"><img className="nur-tag" src="/marke/logo-kurz-hell.svg" width={231} height={24} alt="" /><img className="nur-nacht" src="/marke/logo-kurz-dunkel.svg" width={231} height={24} alt="" /></Link>
        <nav className="kopf-nav" aria-label="Hauptnavigation">
          <NavLink href="/fahrzeuge">Fahrzeuge</NavLink><NavLink href="/fahrzeugankauf">Auto verkaufen</NavLink>
          <span className="nur-breit"><NavLink href="/service">Service</NavLink><NavLink href="/kontakt">Kontakt</NavLink></span><SavedLink />
        </nav>
        <a className="kopf-tel" href={`tel:${business.mobile.e164}`} data-ereignis="anruf" aria-label={`Anrufen: ${business.mobile.display}`}><Phone size={18} aria-hidden /><span>{business.mobile.display}</span></a>
        <ZeitKnopf />
        <button className="menue-knopf" type="button" popoverTarget="menue" aria-label="Menü öffnen"><Menu size={24} aria-hidden /></button>
      </div>
      <nav id="menue" popover="auto" aria-label="Menü">
        <button type="button" popoverTarget="menue" popoverTargetAction="hide" aria-label="Menü schließen"><X size={26} aria-hidden /></button>
        <Link href="/fahrzeuge">Fahrzeuge</Link><Link href="/fahrzeugankauf">Auto verkaufen</Link><Link href="/service">Service</Link>
        <Link href="/haeufige-fragen">Häufige Fragen</Link><Link href="/kontakt">Kontakt</Link>
        <a href={`tel:${business.mobile.e164}`} data-ereignis="anruf" className="menue-tel">{business.mobile.display}</a>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="fuss">
      <div className="rand fuss-raster">
        <address>{address}<br /><a href={`tel:${business.mobile.e164}`} data-ereignis="anruf">{business.mobile.display}</a><br /><a href={`tel:${business.landline.e164}`} data-ereignis="anruf">{business.landline.display}</a><br /><a href={`mailto:${business.email}`} data-ereignis="email">{business.email}</a></address>
        <p>{hoursText.map((h) => <span key={h}>{h}<br /></span>)}</p>
        <nav aria-label="Weitere Seiten"><Link href="/fahrzeuge">Fahrzeuge</Link><Link href="/fahrzeugankauf">Auto verkaufen</Link><Link href="/service">Service</Link><Link href="/haeufige-fragen">Häufige Fragen</Link><Link href="/galerie">Galerie</Link></nav>
        <nav aria-label="Soziale Netzwerke">{business.social.map((s) => <a key={s.url} href={s.url} rel="noopener" target="_blank">{s.name}</a>)}</nav>
        <nav aria-label="Rechtliches"><Link href="/impressum">Impressum</Link><Link href="/datenschutz">Datenschutz</Link><Link href="/agb">AGB</Link></nav>
      </div>
      <div className="rand fuss-marke"><img src="/marke/logo-dunkel.svg" width={1003} height={112} alt="Autosmaya Automobilhandel" loading="lazy" /></div>
    </footer>
  );
}
