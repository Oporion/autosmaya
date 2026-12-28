'use client';
import { useSyncExternalStore } from 'react';

const KEY = 'merkliste'; const EVENT = 'merkliste';
const EMPTY: string[] = []; let cacheRaw: string | null = null; let cache: string[] = EMPTY;
const ids = (raw: string | null): string[] => { try { const v = JSON.parse(raw ?? '[]'); return Array.isArray(v) ? v.map((x) => String(x).slice(0, 8)) : []; } catch { return []; } };

function read(): string[] {
  try {
    let raw = localStorage.getItem(KEY);
    if (raw === null) {
      // Die alte Website nutzte zwei verschiedene Schlüssel; beide werden einmalig übernommen.
      const old = [...ids(localStorage.getItem('favorites')), ...ids(localStorage.getItem('carFavorites'))];
      if (old.length) { raw = JSON.stringify([...new Set(old)]); localStorage.setItem(KEY, raw); localStorage.removeItem('favorites'); localStorage.removeItem('carFavorites'); }
    }
    if (raw !== cacheRaw) { cacheRaw = raw; cache = ids(raw); }
    return cache;
  } catch { return EMPTY; }
}
const subscribe = (fn: () => void) => { addEventListener(EVENT, fn); addEventListener('storage', fn); return () => { removeEventListener(EVENT, fn); removeEventListener('storage', fn); }; };
export const useSaved = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export function toggleSaved(id: string): boolean {
  const list = read(); const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Speicher gesperrt */ }
  dispatchEvent(new Event(EVENT)); return next.includes(id);
}
