import * as z from 'zod';

export const KINDS = {
  frage: 'Frage zum Fahrzeug', probefahrt: 'Probefahrt', besichtigung: 'Besichtigung', rueckruf: 'Rückruf', finanzierung: 'Finanzierung',
  inzahlungnahme: 'Inzahlungnahme', ankauf: 'Auto verkaufen', suchauftrag: 'Suchauftrag', allgemein: 'Allgemeine Anfrage',
} as const;
export type Kind = keyof typeof KINDS;
export const MAX_PHOTOS = 8;

const str = (max: number) => z.string().trim().max(max, `Höchstens ${max} Zeichen`).optional().transform((v) => v || undefined);
const phoneOk = (s: string) => /^[+\d][\d\s()/.-]{5,24}$/.test(s) && s.replace(/\D/g, '').length >= 6;

export const inquirySchema = z.object({
  kind: z.enum(Object.keys(KINDS) as [Kind, ...Kind[]]),
  name: z.string({ error: 'Bitte Ihren Namen angeben' }).trim().min(2, 'Bitte Ihren Namen angeben').max(100),
  kontakt: z.string({ error: 'Bitte Telefonnummer oder E-Mail-Adresse angeben' }).trim().max(160)
    .refine((s) => phoneOk(s) || z.email().safeParse(s).success, 'Bitte eine gültige Telefonnummer oder E-Mail-Adresse angeben'),
  nachricht: str(3000), termin: str(120), fahrzeug: z.string().regex(/^[0-9a-f]{8}$/).optional().catch(undefined),
  auto_marke: str(80), auto_modell: str(80), auto_ez: str(20), auto_km: str(20), auto_zustand: str(1000), wunschpreis: str(20),
  fotos: z.coerce.number().int().min(0).max(MAX_PHOTOS).catch(0), quelle: z.string().max(40).regex(/^[\w. -]*$/).optional().catch(undefined),
}).superRefine((d, ctx) => {
  if (d.kind === 'ankauf') for (const [k, label] of [['auto_marke', 'die Marke'], ['auto_modell', 'das Modell']] as const)
    if (!d[k]) ctx.addIssue({ code: 'custom', path: [k], message: `Bitte ${label} angeben` });
});
export type Inquiry = z.output<typeof inquirySchema>;

/** Alles Wichtige steht zusätzlich im Nachrichtentext, damit keine Angabe an einer fehlenden Spalte scheitert. */
export function toRow(d: Inquiry, id: string, vehicle?: { id: string; title: string; url: string }) {
  const isMail = d.kontakt.includes('@');
  const lines = [
    d.nachricht, d.termin && `Wunschtermin: ${d.termin}`, vehicle && `Fahrzeug: ${vehicle.title} (${vehicle.url})`,
    (d.auto_marke || d.auto_modell) && `Eigenes Auto: ${[d.auto_marke, d.auto_modell].filter(Boolean).join(' ')}`,
    d.auto_ez && `Erstzulassung: ${d.auto_ez}`, d.auto_km && `Kilometerstand: ${d.auto_km}`, d.auto_zustand && `Zustand: ${d.auto_zustand}`,
    d.wunschpreis && `Preisvorstellung: ${d.wunschpreis}`, d.fotos > 0 && `Fotos: ${d.fotos}`,
  ].filter(Boolean);
  const base = {
    id, name: d.name, email: isMail ? d.kontakt : null, phone: isMail ? null : d.kontakt, subject: KINDS[d.kind],
    message: lines.join('\n') || KINDS[d.kind], car_interest: vehicle?.title ?? null, status: 'new',
  };
  return { base, full: { ...base, kind: d.kind, car_id: vehicle?.id ?? null, source: d.quelle ?? null, photos: Array.from({ length: d.fotos }, (_, i) => `${id}/${i + 1}.jpg`) } };
}
