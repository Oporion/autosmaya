/** Getrennt von der Prüfung, damit der Browser keine Prüfbibliothek laden muss. */
export const KINDS = {
  frage: 'Frage zum Fahrzeug', probefahrt: 'Probefahrt', besichtigung: 'Besichtigung', rueckruf: 'Rückruf', finanzierung: 'Finanzierung',
  inzahlungnahme: 'Inzahlungnahme', ankauf: 'Auto verkaufen', suchauftrag: 'Suchauftrag', allgemein: 'Allgemeine Anfrage',
} as const;
export type Kind = keyof typeof KINDS;
export const MAX_PHOTOS = 8;
