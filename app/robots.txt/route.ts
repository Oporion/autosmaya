import { AI_TRAINING, SITE_URL } from '@/lib/business.ts';

/** Begründung und Bot-Liste: docs/AI_CRAWLER_POLICY.md */
export const dynamic = 'force-static';
export function GET() {
  const train = AI_TRAINING === undefined ? '' : `, ai-train=${AI_TRAINING ? 'yes' : 'no'}`;
  const optOut = AI_TRAINING === false ? `\n# Kein Modelltraining. KI-Suche und Abrufe im Auftrag von Nutzern bleiben erlaubt.\n${['__usage_ai-training', 'GPTBot', 'ClaudeBot', 'Applebot-Extended', 'CCBot'].map((b) => `User-agent: ${b}`).join('\n')}\nDisallow: /\n\n# Steuert bei Google Training und Gemini-Antworten gemeinsam; für die Sichtbarkeit in Gemini erlaubt.\nUser-agent: Google-Extended\nAllow: /\nDisallow: /admin\n` : '';
  return new Response(`# Suchmaschinen und KI-Suche sind willkommen.\nUser-agent: *\nContent-Signal: search=yes, ai-input=yes${train}\nAllow: /\nDisallow: /admin\nDisallow: /api/anfrage\nDisallow: /api/ereignis\n${optOut}\nSitemap: ${SITE_URL}/sitemap.xml\n`, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}
