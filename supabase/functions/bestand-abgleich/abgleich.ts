// deno-lint-ignore-file no-explicit-any
import { ausInserat, type Entwurf } from './inserat.ts';

/**
 * Stündlicher Abgleich mit mobile.de.
 * - Inserat ohne Fahrzeug bei uns: anlegen.
 * - Fahrzeug, dessen Inserat es nicht mehr gibt: offline (Status „sold“). Die Zeile und die Fotos bleiben für die Galerie.
 * - Von uns offline genommen und wieder inseriert: wieder online.
 * Im Zweifel passiert nichts: Offline geht ein Fahrzeug nur, wenn es in der Liste fehlt UND mobile.de das einzelne Inserat als gelöscht meldet.
 * Von Hand angelegte Fahrzeuge (ohne mobile_ad_id) und von Hand verkaufte fasst der Abgleich nicht an.
 */
export type Auto = { id: string; brand: string; model: string; year: number; mileage: number; status: 'available' | 'sold'; images: string[]; mobile_ad_id: string | null; mobile_offline_at: string | null };
export type Antwort = { status: number; data: any };
export type Ports = {
  liste: () => Promise<Antwort>; inserat: (id: string) => Promise<Antwort>;
  autos: () => Promise<Auto[]>; anlegen: (row: Record<string, unknown>) => Promise<string>; aendern: (id: string, row: Record<string, unknown>) => Promise<void>;
  fotoSichern: (carId: string, url: string) => Promise<string>; jetzt?: () => Date;
};
export type Ergebnis = { inserate: number; neu: string[]; offline: string[]; wieder_online: string[]; verknuepft: number; fotos_gesichert: number; ohne_inserat: string[]; hinweise: string[] };

/** Fotos liegen bei mobile.de unter einer eindeutigen Nummer. Sie verbindet alte Importe ohne gespeicherte Inseratsnummer. */
const fotoNummern = (urls: string[]) => urls.map((u) => /images\/[0-9a-f]{2}\/([0-9a-f-]{36})/.exec(u)?.[1]).filter((x): x is string => Boolean(x));
const name = (c: { brand: string; model: string; year: number }) => `${c.brand} ${c.model} ${c.year}`;
const FREMD = /^https:\/\/img\.classistatic\.de\//;

export async function abgleichen(p: Ports, { probe = false, maxFotos = 60 } = {}): Promise<Ergebnis> {
  const jetzt = (p.jetzt?.() ?? new Date()).toISOString();
  const e: Ergebnis = { inserate: 0, neu: [], offline: [], wieder_online: [], verknuepft: 0, fotos_gesichert: 0, ohne_inserat: [], hinweise: [] };
  const l = await p.liste();
  if (l.status !== 200 || !Array.isArray(l.data?.ads)) throw new Error(`mobile.de antwortet mit ${l.status}, nichts geändert`);
  const ads: any[] = l.data.ads.filter((a: any) => a?.mobileAdId);
  if (!ads.length) throw new Error('mobile.de liefert eine leere Liste, nichts geändert');
  e.inserate = ads.length; const online = new Set(ads.map((a) => String(a.mobileAdId)));
  const total = Number(l.data.total ?? ads.length); if (total > ads.length) e.hinweise.push(`mobile.de meldet ${total} Inserate, gelesen wurden ${ads.length}`);

  const autos = await p.autos(); const bekannt = new Map(autos.filter((c) => c.mobile_ad_id).map((c) => [c.mobile_ad_id!, c]));

  for (const kurz of ads) {
    const adId = String(kurz.mobileAdId);
    try {
      const da = bekannt.get(adId);
      if (da) {
        if (da.status === 'sold' && da.mobile_offline_at) { if (!probe) await p.aendern(da.id, { status: 'available', mobile_offline_at: null }); da.status = 'available'; da.mobile_offline_at = null; e.wieder_online.push(name(da)); }
        continue;
      }
      const voll = await p.inserat(adId); if (voll.status !== 200 || !voll.data) { e.hinweise.push(`Inserat ${adId} nicht lesbar (${voll.status})`); continue; }
      const neu: Entwurf = ausInserat(voll.data); const fotos = new Set(fotoNummern(neu.images));
      const alt = autos.find((c) => !c.mobile_ad_id && (fotoNummern(c.images).some((n) => fotos.has(n)) || (c.brand.toLowerCase() === neu.brand.toLowerCase() && c.model.trim().toLowerCase() === neu.model.trim().toLowerCase() && c.year === neu.year && c.mileage === neu.mileage)));
      if (alt) { if (!probe) await p.aendern(alt.id, { mobile_ad_id: adId }); alt.mobile_ad_id = adId; e.verknuepft++; continue; }
      const fehlt = [!neu.brand && 'Marke', !neu.model && 'Modell', !neu.year && 'Erstzulassung', !neu.price && 'Preis', !neu.images.length && 'Fotos'].filter(Boolean);
      if (fehlt.length) { e.hinweise.push(`${name(neu)}: Im Inserat fehlt ${fehlt.join(', ')}. Wird übernommen, sobald es ergänzt ist.`); continue; }
      const row = { brand: neu.brand, model: neu.model, year: neu.year, price: neu.price, mileage: neu.mileage, images: neu.images, description: neu.description, features: [], additionalfeatures: neu.additionalFeatures,
        specs: JSON.stringify(neu.specs), condition: JSON.stringify(neu.condition), status: 'available', mobile_ad_id: adId }; // specs/condition als Text, wie die Verwaltung sie speichert
      const id = probe ? '' : await p.anlegen(row); e.neu.push(name(neu));
      autos.push({ id, brand: neu.brand, model: neu.model, year: neu.year, mileage: neu.mileage, images: neu.images, status: 'available', mobile_ad_id: adId, mobile_offline_at: null });
    } catch (err) { e.hinweise.push(`Inserat ${adId}: ${err instanceof Error ? err.message : err}`); }
  }

  for (const c of autos.filter((x) => x.status === 'available' && !online.has(x.mobile_ad_id ?? ''))) {
    if (!c.mobile_ad_id) { e.ohne_inserat.push(name(c)); continue; }
    if (c.mobile_offline_at) continue; // jemand hat es danach von Hand wieder eingestellt
    try {
      const { status } = await p.inserat(c.mobile_ad_id);
      if (status !== 404 && status !== 410) { e.hinweise.push(`${name(c)} fehlt in der Liste, mobile.de antwortet aber mit ${status}. Bleibt online.`); continue; }
      if (!probe) await p.aendern(c.id, { status: 'sold', mobile_offline_at: jetzt });
      e.offline.push(name(c));
    } catch (err) { e.hinweise.push(`${name(c)}: ${err instanceof Error ? err.message : err}`); }
  }

  // mobile.de löscht Fotos einige Zeit nach dem Inserat. Deshalb liegt von jedem Foto eine Kopie bei uns.
  if (!probe) for (const c of [...autos].sort((a, b) => Number(b.status === 'sold') - Number(a.status === 'sold'))) {
    // Erst verknüpfen, dann kopieren: über die ursprünglichen Adressen erkennt der Abgleich alte Importe.
    if (e.fotos_gesichert >= maxFotos || (c.status === 'available' && !c.mobile_ad_id)) continue;
    const urls = [...c.images]; let kopiert = 0;
    for (let i = 0; i < urls.length && e.fotos_gesichert < maxFotos; i++) {
      if (!FREMD.test(urls[i])) continue;
      try { urls[i] = await p.fotoSichern(c.id, urls[i]); kopiert++; e.fotos_gesichert++; } catch { /* bei mobile.de gelöscht oder gerade nicht erreichbar: Adresse bleibt stehen */ }
    }
    if (kopiert) try { await p.aendern(c.id, { images: urls }); } catch (err) { e.hinweise.push(`${name(c)}, Fotos: ${err instanceof Error ? err.message : err}`); }
  }
  return e;
}
