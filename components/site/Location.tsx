import { business, hoursText, whatsappUrl } from '@/lib/business.ts';
import { Today } from './client.tsx';

export const Location = () => (
  <section className="standort">
    <div className="rand">
      <h2>{business.street}<br />{business.postalCode} {business.city}</h2>
      <div><Today /><p>{hoursText.map((h) => <span key={h}>{h}<br /></span>)}Sonntag geschlossen</p>
        <div className="knoepfe"><a className="knopf gold" href={business.mapsUrl} target="_blank" rel="noopener" data-ereignis="route">Route planen</a><a className="knopf umriss" href={`tel:${business.mobile.e164}`} data-ereignis="anruf">{business.mobile.display}</a><a className="knopf umriss" href={whatsappUrl('Hallo Autosmaya, ')} target="_blank" rel="noopener" data-ereignis="whatsapp">WhatsApp</a></div></div>
    </div>
  </section>
);
