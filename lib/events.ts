/** Erlaubte Ereignisse. Gezählt wird je Tag, Ereignis, Fahrzeug und Herkunft – ohne IP, Kennung oder Cookie. */
export const EVENTS = ['liste', 'suche', 'fahrzeug', 'merken', 'teilen', 'anruf', 'whatsapp', 'email', 'route', 'formular_begonnen', 'formular_gesendet'] as const;
export type EventName = (typeof EVENTS)[number];

const GROUPS: [RegExp, string][] = [
  [/(^|\.)(chatgpt|openai)\.com$/, 'ChatGPT'], [/(^|\.)perplexity\.ai$/, 'Perplexity'], [/(^|\.)claude\.ai$/, 'Claude'], [/^gemini\.google\./, 'Gemini'], [/^copilot\.microsoft\.com$/, 'Copilot'],
  [/(^|\.)(google|bing|duckduckgo|ecosia|yahoo|startpage)\./, 'Suchmaschine'], [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)tiktok\.com$/, 'TikTok'],
  [/(^|\.)(facebook\.com|fb\.me)$/, 'Facebook'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'], [/(^|\.)mobile\.de$/, 'mobile.de'], [/(^|\.)kleinanzeigen\.de$/, 'Kleinanzeigen'],
];
/** Grobe Herkunft: utm_source (Kampagnenlink) vor Verweis, sonst „Direkt“. */
export function sourceOf(search: string, referrer: string, ownHost: string): string {
  const p = new URLSearchParams(search); const utm = p.get('utm_source');
  if (utm) return [utm, p.get('utm_campaign')].filter(Boolean).join(' ').replace(/[^\w. -]/g, '').slice(0, 40) || 'Direkt';
  let host = ''; try { host = new URL(referrer).hostname.replace(/^www\./, ''); } catch { return 'Direkt'; }
  if (!host || host === ownHost.replace(/^www\./, '')) return 'Direkt';
  return GROUPS.find(([re]) => re.test(host))?.[1] ?? 'Andere Website';
}
