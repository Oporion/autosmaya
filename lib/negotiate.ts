/** Bevorzugt der Client Markdown vor HTML? RFC 9110: q-Werte zählen, der Wildcard-Eintrag bekommt HTML. */
export function prefersMarkdown(accept: string | null): boolean {
  if (!accept?.toLowerCase().includes('text/markdown')) return false;
  const q: Record<string, number> = {};
  for (const part of accept.toLowerCase().split(',')) {
    const [type, ...params] = part.trim().split(';').map((s) => s.trim());
    const raw = params.find((p) => p.startsWith('q='))?.slice(2);
    const n = raw === undefined ? 1 : Number(raw);
    q[type] = Number.isFinite(n) ? Math.min(Math.max(n, 0), 1) : 0;
  }
  const md = q['text/markdown'] ?? 0;
  const html = q['text/html'] ?? q['application/xhtml+xml'] ?? 0;
  return md > 0 && md >= html;
}

/** Seiten mit Markdown-Fassung. Alles andere (Verwaltung, API, Merkliste) hat keine. */
export const hasMarkdown = (path: string) =>
  /^\/(?:|fahrzeuge(?:\/[a-z0-9-]+)?|fahrzeugankauf|service|haeufige-fragen|kontakt|impressum|datenschutz|agb)$/.test(path);

/** /index.md → /, /fahrzeuge/index.md → /fahrzeuge, /kontakt.md → /kontakt */
export const htmlPathOf = (mdPath: string) => mdPath.replace(/\.md$/, '').replace(/\/index$/, '') || '/';
export const markdownPathOf = (path: string) => (path === '/' ? '/index.md' : `${path}.md`);
