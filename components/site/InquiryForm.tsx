'use client';
import { Camera, X } from 'lucide-react';
import Link from 'next/link';
import { useId, useRef, useState } from 'react';
import { business, whatsappUrl } from '@/lib/business.ts';
import { currentSource, track } from '@/lib/client/track.ts';
import { KINDS, MAX_PHOTOS, type Kind } from '@/lib/inquiry-kinds.ts';

type Props = { kinds: Kind[]; vehicle?: { id: string; title: string }; defaults?: Record<string, string>; submit?: string };
type State = { step: 'offen' | 'sendet' | 'fertig'; error?: string; fields: Record<string, string[] | undefined>; note?: string };

/** Verkleinert auf 1600 px und schreibt neu als JPEG; Standort und andere EXIF-Daten gehen dabei verloren. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)); const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Bild nicht lesbar'))), 'image/jpeg', 0.82));
}

export function InquiryForm({ kinds, vehicle, defaults = {}, submit = 'Anfrage senden' }: Props) {
  const uid = useId(); const [kind, setKind] = useState<Kind>(kinds[0]); const [photos, setPhotos] = useState<{ blob: Blob; url: string }[]>([]);
  const [s, set] = useState<State>({ step: 'offen', fields: {} }); const begun = useRef(false); const result = useRef<HTMLDivElement>(null);
  const isPurchase = kind === 'ankauf'; const wantsCar = isPurchase || kind === 'inzahlungnahme'; const wantsDate = kind === 'probefahrt' || kind === 'besichtigung' || kind === 'rueckruf';

  async function addPhotos(files: FileList | null) {
    const chosen = [...(files ?? [])].slice(0, MAX_PHOTOS - photos.length); const bad: string[] = [];
    const next = await Promise.all(chosen.map(async (f) => { try { const blob = await shrink(f); return { blob, url: URL.createObjectURL(blob) }; } catch { bad.push(f.name); return null; } }));
    setPhotos((p) => [...p, ...next.filter((x) => x !== null)].slice(0, MAX_PHOTOS));
    set((o) => ({ ...o, note: bad.length ? `Nicht lesbar: ${bad.join(', ')}. Bitte JPG oder PNG verwenden.` : undefined }));
  }

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const data: Record<string, unknown> = Object.fromEntries(new FormData(form)); delete data.bilder;
    set({ step: 'sendet', fields: {} });
    try {
      const res = await fetch('/api/anfrage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...data, fotos: isPurchase ? photos.length : 0, quelle: currentSource() }) });
      const body = (await res.json().catch(() => ({}))) as { error?: string; fields?: State['fields']; uploads?: string[] };
      if (!res.ok) {
        set({ step: 'offen', error: body.error ?? 'Die Anfrage wurde nicht gesendet. Bitte versuchen Sie es noch einmal.', fields: body.fields ?? {} });
        const first = Object.keys(body.fields ?? {})[0]; if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        return;
      }
      let note: string | undefined;
      if (isPurchase && photos.length) {
        const urls = body.uploads ?? [];
        const ok = await Promise.all(photos.map(async (p, i) => { try { return !!urls[i] && (await fetch(urls[i], { method: 'PUT', headers: { 'content-type': 'image/jpeg' }, body: p.blob })).ok; } catch { return false; } }));
        if (ok.includes(false)) note = 'Einige Fotos kamen nicht an. Schicken Sie sie uns gern per WhatsApp.';
      }
      track('formular_gesendet', vehicle?.id); set({ step: 'fertig', fields: {}, note }); requestAnimationFrame(() => result.current?.focus());
    } catch { set({ step: 'offen', error: 'Keine Verbindung. Ihre Angaben stehen noch im Formular, bitte versuchen Sie es noch einmal.', fields: {} }); }
  }

  if (s.step === 'fertig') return (
    <div className="hinweis gut" ref={result} tabIndex={-1} role="status"><h3>Ihre Anfrage ist bei uns.</h3>
      <p>Wir melden uns bei Ihnen{vehicle ? ` zum ${vehicle.title}` : ''}. Wenn es eilt: <a href={`tel:${business.mobile.e164}`} data-ereignis="anruf">{business.mobile.display}</a>.</p>{s.note && <p>{s.note}</p>}</div>
  );

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => {
    const err = s.fields[name]?.[0]; const id = `${uid}-${name}`;
    return <div className="feld"><label htmlFor={id}>{label}</label><input id={id} name={name} defaultValue={defaults[name]} aria-invalid={!!err} aria-describedby={err ? `${id}-f` : undefined} {...props} />{err && <p className="feld-fehler" id={`${id}-f`}>{err}</p>}</div>;
  };
  return (
    <form className="formular" action="/api/anfrage" method="post" onSubmit={send} onFocus={() => { if (!begun.current) { begun.current = true; track('formular_begonnen', vehicle?.id); } }}>
      {vehicle && <input type="hidden" name="fahrzeug" value={vehicle.id} />}
      {kinds.length === 1 ? <input type="hidden" name="kind" value={kind} /> : (
        <fieldset className="auswahl"><legend>Worum geht es?</legend>{kinds.map((k) => <label key={k}><input type="radio" name="kind" value={k} checked={k === kind} onChange={() => setKind(k)} /><span>{KINDS[k]}</span></label>)}</fieldset>)}
      {wantsCar && <div className="zwei">{field('auto_marke', isPurchase ? 'Marke' : 'Marke Ihres Autos', { required: isPurchase, autoComplete: 'off' })}{field('auto_modell', isPurchase ? 'Modell' : 'Modell Ihres Autos', { required: isPurchase, autoComplete: 'off' })}
        {field('auto_ez', 'Erstzulassung', { inputMode: 'numeric', placeholder: 'z. B. 2017' })}{field('auto_km', 'Kilometerstand', { inputMode: 'numeric', placeholder: 'z. B. 95.000' })}</div>}
      {isPurchase && <><div className="feld"><label htmlFor={`${uid}-z`}>Zustand und bekannte Schäden (freiwillig)</label><textarea id={`${uid}-z`} name="auto_zustand" rows={3} maxLength={1000} /></div>
        <div className="feld"><span id={`${uid}-fl`}>Fotos (freiwillig, bis zu {MAX_PHOTOS})</span>
          <div className="fotos">{photos.map((p, i) => <span key={p.url} className="foto">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.url} alt={`Ihr Foto ${i + 1}`} /><button type="button" aria-label={`Foto ${i + 1} entfernen`} onClick={() => { URL.revokeObjectURL(p.url); setPhotos((x) => x.filter((y) => y !== p)); }}><X size={16} aria-hidden /></button></span>)}
            {photos.length < MAX_PHOTOS && <label className="foto-neu"><Camera aria-hidden /><span>Fotos wählen</span><input type="file" name="bilder" accept="image/*" multiple aria-describedby={`${uid}-fh`} onChange={(e) => { void addPhotos(e.target.files); e.target.value = ''; }} /></label>}</div>
          <p className="klein" id={`${uid}-fh`}>Am besten außen von allen Seiten, Innenraum, Tacho und Schäden. Bitte keine Ausweise oder Fahrzeugpapiere.</p></div>
        {field('wunschpreis', 'Ihre Preisvorstellung (freiwillig)', { inputMode: 'numeric' })}</>}
      <div className="zwei">{field('name', 'Name', { required: true, autoComplete: 'name', minLength: 2 })}{field('kontakt', 'Telefon oder E-Mail', { required: true, autoComplete: 'tel' })}</div>
      {wantsDate && field('termin', kind === 'rueckruf' ? 'Wann passt es Ihnen?' : 'Wunschtermin', { placeholder: 'z. B. Samstag ab 11 Uhr' })}
      {!isPurchase && <div className="feld"><label htmlFor={`${uid}-n`}>{kind === 'suchauftrag' ? 'Was suchen Sie?' : kind === 'allgemein' ? 'Nachricht' : 'Nachricht (freiwillig)'}</label><textarea id={`${uid}-n`} name="nachricht" rows={3} maxLength={3000} required={kind === 'suchauftrag' || kind === 'allgemein'} defaultValue={defaults.nachricht} /></div>}
      <div className="falle" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div role="alert">{s.error && <div className="hinweis fehler"><p>{s.error}</p>
        <p><a href={whatsappUrl(vehicle ? `Hallo, ich interessiere mich für den ${vehicle.title}.` : 'Hallo, ich habe eine Frage.')} data-ereignis="whatsapp" data-fahrzeug={vehicle?.id}>WhatsApp öffnen</a> oder anrufen: <a href={`tel:${business.mobile.e164}`} data-ereignis="anruf">{business.mobile.display}</a></p></div>}</div>
      {s.note && <p className="klein">{s.note}</p>}
      <button className="knopf gold" type="submit" disabled={s.step === 'sendet'}>{s.step === 'sendet' ? 'Wird gesendet …' : submit}</button>
      <p className="klein">Unverbindlich. Wir nutzen Ihre Angaben nur, um Ihre Anfrage zu beantworten. Mehr dazu unter <Link href="/datenschutz">Datenschutz</Link>.</p>
    </form>
  );
}
