'use client';
import { sourceOf, type EventName } from '../events.ts';

// Herkunft nur im Arbeitsspeicher: überlebt Seitenwechsel innerhalb der Website, wird nie auf dem Gerät gespeichert.
const source = typeof window === 'undefined' ? 'Direkt' : sourceOf(location.search, document.referrer, location.hostname);
export const currentSource = () => source;

export function track(name: EventName, fahrzeug?: string) {
  const body = JSON.stringify({ name, fahrzeug, quelle: source });
  if (!navigator.sendBeacon?.('/api/ereignis', body)) void fetch('/api/ereignis', { method: 'POST', body, keepalive: true }).catch(() => {});
}
