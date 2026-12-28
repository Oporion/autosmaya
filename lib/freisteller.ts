/**
 * Freigestellte Fahrzeuge für Bühne und Karten, erzeugt mit scripts/freistellen.py aus den Fotos des jeweiligen Inserats.
 * Schlüssel: die ersten acht Zeichen der Fahrzeugnummer. Fehlt ein Eintrag, zeigt die Website das normale Foto.
 * blick: wohin die Front zeigt (in diese Richtung fährt das Auto). licht: Mitte des vorderen Scheinwerfers in Prozent der Bildfläche.
 */
export type Cutout = { width: number; height: number; blick: 'links' | 'rechts'; licht: [x: number, y: number] };
export const cutouts: Record<string, Cutout> = {
  '918c9cdb': { width: 1100, height: 612, blick: 'links', licht: [35, 57] },
  '5bb1d889': { width: 1100, height: 621, blick: 'links', licht: [40, 50] },
  c326f0ab: { width: 1100, height: 561, blick: 'rechts', licht: [64, 50] },
  '39e3ab68': { width: 1100, height: 614, blick: 'rechts', licht: [61, 54] },
  '338c7172': { width: 1100, height: 604, blick: 'links', licht: [41, 55] },
  a2cbb336: { width: 1100, height: 553, blick: 'links', licht: [9, 47] },
  '46f37c53': { width: 1100, height: 712, blick: 'rechts', licht: [60, 57] },
  '50af95c9': { width: 1100, height: 697, blick: 'links', licht: [31, 56] },
};
export const cutoutOf = (id: string): (Cutout & { src: string }) | undefined => {
  const key = id.slice(0, 8); return Object.hasOwn(cutouts, key) ? { src: `/autos/${key}.webp`, ...cutouts[key] } : undefined;
};
