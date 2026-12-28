import { createRemoteJWKSet, jwtVerify } from 'npm:jose@6.1.3';
import { createHandler } from './handler.ts';

/**
 * Verbindet die Website auf Vercel mit der Datenbank, ohne dass ein Secret key kopiert werden muss.
 * Vercel weist sich mit einem kurzlebigen, signierten Token aus (OIDC). Angenommen wird nur dieses eine Projekt.
 * Supabase stellt den Schlüssel für den Schreibzugriff selbst bereit, er verlässt Supabase nicht.
 */
const TEAM = 'sainteofficials-projects';
const PROJECT_ID = 'prj_l9oHcec8ug27MnW8fvjybv2Uw4jN';
const ISSUER = `https://oidc.vercel.com/${TEAM}`;
const jwks = createRemoteJWKSet(new URL(`${ISSUER}/.well-known/jwks`));

const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>;
const key = secretKeys.default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(createHandler({
  url: Deno.env.get('SUPABASE_URL')!, key,
  verify: async (token) => {
    try {
      const { payload } = await jwtVerify(token, jwks, { issuer: ISSUER, audience: `https://vercel.com/${TEAM}` });
      return payload.project_id === PROJECT_ID && ['production', 'preview'].includes(String(payload.environment));
    } catch (e) { console.error('[ausweis]', e instanceof Error ? e.message : e); return false; }
  },
}));
