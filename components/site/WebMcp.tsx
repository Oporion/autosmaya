'use client';
import { useEffect } from 'react';

type Tool = { name: string; title: string; description: string; inputSchema: object; annotations: { readOnlyHint: boolean }; execute: (input: Record<string, unknown>) => Promise<unknown> };
type ModelContext = { registerTool: (tool: Tool, options: { signal: AbortSignal }) => Promise<void> | void };

/**
 * WebMCP, experimentell (Chrome Origin Trial, kein Standard). Ohne Unterstützung passiert nichts.
 * Bewusst nur lesende Werkzeuge: Anfragen schickt immer der Mensch selbst ab.
 */
export function WebMcp() {
  useEffect(() => {
    const ctx = (document as unknown as { modelContext?: ModelContext }).modelContext;
    if (!ctx?.registerTool) return;
    const abort = new AbortController();
    const get = async (url: string) => { const r = await fetch(url, { signal: abort.signal }); return { content: [{ type: 'text', text: await r.text() }] }; };
    const tools: Tool[] = [
      { name: 'fahrzeuge_suchen', title: 'Fahrzeuge suchen', description: 'Sucht im verfügbaren Bestand von Autosmaya. Liefert Preis, Kilometerstand, Daten und Links.', annotations: { readOnlyHint: true },
        inputSchema: { type: 'object', properties: { q: { type: 'string', description: 'Freitext, z. B. „Automatik bis 12.000 Euro“' }, marke: { type: 'string' }, preis_bis: { type: 'integer' }, km_bis: { type: 'integer' }, ez_ab: { type: 'integer' }, kraftstoff: { type: 'string', enum: ['benzin', 'diesel', 'hybrid', 'elektro', 'gas'] }, getriebe: { type: 'string', enum: ['automatik', 'schaltgetriebe'] } } },
        execute: (input) => get(`/api/fahrzeuge?${new URLSearchParams(Object.entries(input).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]))}`) },
      { name: 'fahrzeug_ansehen', title: 'Fahrzeugdetails', description: 'Alle Angaben und die Verfügbarkeit zu einem Fahrzeug.', annotations: { readOnlyHint: true },
        inputSchema: { type: 'object', properties: { id: { type: 'string', pattern: '^[0-9a-f]{8}$', description: 'Achtstellige Fahrzeugnummer' } }, required: ['id'] },
        execute: ({ id }) => get(`/api/fahrzeuge/${encodeURIComponent(String(id))}`) },
    ];
    void Promise.allSettled(tools.map(async (t) => ctx.registerTool(t, { signal: abort.signal })));
    return () => abort.abort();
  }, []);
  return null;
}
