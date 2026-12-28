import { address, business, CREDIT_WARNING, hoursText } from './business.ts';

export type Faq = { id: string; topic: 'kaufen' | 'verkaufen' | 'kontakt'; question: string; answer: string; keywords: string };

/**
 * Antworten beruhen auf den Angaben der bisherigen Website. Garantie- und TÜV-Zusagen
 * wurden bewusst nicht übernommen (docs/OFFENE_PUNKTE.md).
 */
export const faqs: Faq[] = [
  { id: 'kauf-ablauf', topic: 'kaufen', question: 'Wie läuft der Fahrzeugkauf ab?', keywords: 'kaufen kauf ablauf kaufprozess auto',
    answer: 'Sie suchen ein Fahrzeug aus und vereinbaren einen Termin zur Besichtigung und Probefahrt. Passt alles, unterschreiben wir vor Ort einen schriftlichen Kaufvertrag. Eine Anfrage über die Website ist unverbindlich.' },
  { id: 'probefahrt', topic: 'kaufen', question: 'Kann ich eine Probefahrt machen?', keywords: 'probefahrt probe fahren testen termin besichtigung besichtigen besichtigungstermin vereinbaren',
    answer: `Ja, nach Terminvereinbarung. Fragen Sie den Termin direkt beim Fahrzeug an, per WhatsApp oder telefonisch unter ${business.mobile.display}. Bringen Sie bitte Ihren gültigen Führerschein mit.` },
  { id: 'inzahlungnahme', topic: 'kaufen', question: 'Kann ich mein Auto in Zahlung geben?', keywords: 'inzahlungnahme zahlung geben eintauschen altes tauschen',
    answer: 'Ja. Nennen Sie uns in der Anfrage Marke, Modell, Erstzulassung und Kilometerstand Ihres Autos. Den Betrag legen wir nach einer Besichtigung fest.' },
  { id: 'finanzierung', topic: 'kaufen', question: 'Kann ich ein Fahrzeug finanzieren?', keywords: 'finanzierung finanzieren rate raten kredit bank ratenzahlung',
    answer: `Ja, wir vermitteln Finanzierungen über Partner. Ob und zu welchen Bedingungen, entscheidet der Kreditgeber. ${CREDIT_WARNING}` },
  { id: 'zahlung', topic: 'kaufen', question: 'Wie kann ich bezahlen?', keywords: 'bezahlen zahlen überweisung bar barzahlung zahlungsmöglichkeiten zahlungsarten',
    answer: 'Bei der Übergabe per Banküberweisung oder in bar.' },
  { id: 'zulassung', topic: 'kaufen', question: 'Helfen Sie bei der Zulassung?', keywords: 'zulassung anmelden zulassen kennzeichen versicherung überführung',
    answer: 'Auf Wunsch übernehmen wir die Zulassung. Sprechen Sie uns beim Kauf darauf an, dann nennen wir Ihnen Kosten und benötigte Unterlagen.' },
  { id: 'auto-verkaufen', topic: 'verkaufen', question: 'Kauft Autosmaya mein Auto an?', keywords: 'verkaufen ankauf ankaufen loswerden verkauf privat',
    answer: 'Ja. Schicken Sie uns die Eckdaten und am besten ein paar Fotos über das Ankaufformular. Wir melden uns mit einer ersten Einschätzung. Ein verbindliches Angebot gibt es erst nach einer Besichtigung.' },
  { id: 'ankauf-unterlagen', topic: 'verkaufen', question: 'Welche Unterlagen brauche ich beim Verkauf?', keywords: 'unterlagen papiere dokumente fahrzeugschein fahrzeugbrief zulassungsbescheinigung schlüssel',
    answer: 'Zum Termin bringen Sie bitte Zulassungsbescheinigung Teil I und Teil II, Ihren Ausweis, alle Schlüssel und, falls vorhanden, Serviceheft und den letzten HU-Bericht mit. Laden Sie Ausweise und Fahrzeugpapiere bitte nicht über die Website hoch.' },
  { id: 'standort', topic: 'kontakt', question: 'Wo finde ich Autosmaya?', keywords: 'wo standort adresse anfahrt befindet dortmund sitz unternehmen',
    answer: `${address}.` },
  { id: 'oeffnungszeiten', topic: 'kontakt', question: 'Wann ist geöffnet?', keywords: 'öffnungszeiten geöffnet offen wann samstag uhrzeit',
    answer: `${hoursText.join(', ')}. Sonntags ist geschlossen.` },
];

export const services = [
  { id: 'inzahlungnahme', title: 'Inzahlungnahme', text: 'Ihr jetziges Auto rechnen wir auf den Kaufpreis an. Den Betrag legen wir nach einer Besichtigung fest.' },
  { id: 'finanzierung', title: 'Finanzierung', text: 'Wir vermitteln Finanzierungen über Partner. Über Zusage und Bedingungen entscheidet der Kreditgeber.', note: CREDIT_WARNING },
  { id: 'zulassung', title: 'Zulassung', text: 'Auf Wunsch melden wir das Fahrzeug für Sie an. Kosten und Unterlagen nennen wir vorab.' },
] as const;

/** Ablauf beim Ankauf. Steht auf der Startseite und der Ankaufseite. */
export const sellSteps = [
  { title: 'Daten und Fotos schicken', text: 'Marke, Modell, Kilometerstand und ein paar Fotos. Wir sehen uns alles an und melden uns mit einer ersten Einschätzung.' },
  { title: 'Mit dem Auto vorbeikommen', text: 'Passt die Richtung, machen wir einen Termin und sehen uns das Auto zusammen an.' },
  { title: 'Angebot bekommen', text: 'Nach der Besichtigung machen wir Ihnen ein verbindliches Angebot. Auch, wenn Sie bei uns kein Auto kaufen.' },
] as const;
