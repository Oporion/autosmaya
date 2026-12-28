import { notFound } from 'next/navigation';
/** Fängt unbekannte Adressen ab, damit die 404-Seite im normalen Layout erscheint. */
export default function Page() { notFound(); }
