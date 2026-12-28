import { address, business } from './business.ts';

export type Section = { title: string; paragraphs: string[] };
export type LegalPage = { title: string; description: string; updated: string; sections: Section[] };

/*
 * ENTWURF – vor dem Livegang juristisch prüfen lassen (docs/OFFENE_PUNKTE.md).
 * Die Texte beschreiben, was diese Website technisch tut. Ändert sich das, muss der Text mitziehen.
 */
export const legal: Record<'impressum' | 'datenschutz' | 'agb', LegalPage> = {
  impressum: {
    title: 'Impressum', description: 'Anbieterkennzeichnung von Autosmaya in Dortmund.', updated: '2026-12-28',
    sections: [
      { title: 'Anbieter', paragraphs: [`Autosmaya – KFZ Handel\nInhaber: ${business.owner}\n${business.street}\n${business.postalCode} ${business.city}`] },
      { title: 'Kontakt', paragraphs: [`Telefon mobil: ${business.mobile.display}\nTelefon Festnetz: ${business.landline.display}\nE-Mail: ${business.email}`] },
      { title: 'Zuständige Aufsichtsbehörde', paragraphs: ['Stadt Dortmund'] },
      { title: 'Verbraucherstreitbeilegung', paragraphs: ['Wir sind nicht verpflichtet und nicht bereit, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'] },
    ],
  },
  datenschutz: {
    title: 'Datenschutz', description: 'Welche Daten autosmaya.de verarbeitet, wofür und wie lange.', updated: '2026-12-28',
    sections: [
      { title: 'Verantwortlich', paragraphs: [`Autosmaya – KFZ Handel, Inhaber ${business.owner}, ${address}. E-Mail: ${business.email}`] },
      { title: 'Kurz gesagt', paragraphs: ['Diese Website setzt keine Cookies, bindet keine Werbe- oder Analysedienste ein und lädt keine Schriften oder Karten von fremden Servern. Personenbezogene Daten speichern wir nur, wenn Sie uns eine Anfrage schicken.'] },
      { title: 'Aufruf der Website', paragraphs: ['Beim Aufruf verarbeitet unser Hosting-Dienstleister Vercel technisch notwendige Verbindungsdaten wie IP-Adresse, Zeitpunkt und aufgerufene Adresse, um die Seite auszuliefern und Angriffe abzuwehren (Art. 6 Abs. 1 lit. f DSGVO). Fahrzeugdaten und Fahrzeugbilder liegen beim Dienstleister Supabase; beim Laden eines Bildes kann Ihre IP-Adresse auch dort oder beim Bildserver von mobile.de verarbeitet werden.'] },
      { title: 'Anfragen über Formulare', paragraphs: ['Wir speichern, was Sie eintragen: Name, Telefonnummer oder E-Mail-Adresse, Ihre Nachricht, das betreffende Fahrzeug und beim Ankauf die Angaben und Fotos zu Ihrem Auto. Zweck ist die Bearbeitung Ihrer Anfrage (Art. 6 Abs. 1 lit. b DSGVO). Zusätzlich speichern wir, über welche Art von Seite Sie zu uns gekommen sind, zum Beispiel „Suchmaschine“ oder „Instagram“, ohne Kennung Ihrer Person.', 'Fotos verkleinert Ihr Browser vor dem Versand. Dabei werden Aufnahmeort und andere Zusatzdaten entfernt.'] },
      { title: 'Statistik ohne Personenbezug', paragraphs: ['Wir zählen je Tag, wie oft bestimmte Dinge passieren, zum Beispiel „Fahrzeugseite geöffnet“ oder „Telefonnummer angetippt“. Gespeichert werden nur Summen. IP-Adresse, Gerätekennung oder Nutzerprofil speichern wir dafür nicht.'] },
      { title: 'Merkliste und Tag- oder Nachtansicht', paragraphs: ['Wenn Sie ein Fahrzeug merken, speichert Ihr Browser dessen Nummer auf Ihrem Gerät. Die Merkliste wird nicht an uns übertragen. Sie ist für die von Ihnen gewünschte Funktion erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG).', 'Schalten Sie die Tag- oder Nachtansicht von Hand um, merkt sich Ihr Browser diese Wahl, bis Sie den Tab schließen. Auch sie wird nicht an uns übertragen.'] },
      { title: 'WhatsApp, Google Maps und soziale Netzwerke', paragraphs: ['Wir verlinken diese Dienste nur. Daten fließen erst dorthin, wenn Sie den Link öffnen. Dann gelten die Datenschutzhinweise des jeweiligen Anbieters. Für Anfragen können Sie statt WhatsApp immer Telefon, E-Mail oder unser Formular nutzen.'] },
      { title: 'Ihre Rechte', paragraphs: ['Sie können Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit verlangen und der Verarbeitung widersprechen. Schreiben Sie uns dazu eine E-Mail. Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren, in Nordrhein-Westfalen bei der Landesbeauftragten für Datenschutz und Informationsfreiheit.'] },
    ],
  },
  agb: {
    title: 'Allgemeine Geschäftsbedingungen', description: 'Geschäftsbedingungen von Autosmaya für den Kauf von Gebrauchtfahrzeugen.', updated: '2026-12-28',
    sections: [
      { title: '1. Geltungsbereich', paragraphs: ['Diese Bedingungen gelten für alle Verträge, die zwischen Autosmaya und dem Käufer über den Kauf von Gebrauchtfahrzeugen geschlossen werden.'] },
      { title: '2. Vertragsschluss', paragraphs: ['Die Darstellung der Fahrzeuge auf der Website ist kein bindendes Angebot. Mit einer Anfrage bekunden Sie Ihr Interesse. Der Kaufvertrag kommt erst mit der Unterzeichnung des schriftlichen Kaufvertrags zustande.'] },
      { title: '3. Preise und Zahlung', paragraphs: ['Alle angegebenen Preise sind Endpreise. Die Zahlung erfolgt bei Übergabe des Fahrzeugs per Banküberweisung oder in bar.'] },
      { title: '4. Gewährleistung', paragraphs: ['Es gelten die gesetzlichen Gewährleistungsrechte.'] },
      { title: '5. Haftung', paragraphs: ['Autosmaya haftet für Schäden nur bei Vorsatz und grober Fahrlässigkeit. Dies gilt nicht für die Verletzung von Leben, Körper und Gesundheit.'] },
      { title: '6. Schlussbestimmungen', paragraphs: ['Es gilt das Recht der Bundesrepublik Deutschland. Gerichtsstand ist Dortmund, soweit gesetzlich zulässig.'] },
    ],
  },
};
