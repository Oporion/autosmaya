import type { NextConfig } from 'next';

const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? 'https://example.supabase.co');
const isLocal = supabase.hostname === '127.0.0.1';
const dev = process.env.NODE_ENV === 'development';

// 'unsafe-inline' bei script-src: Next.js liefert Startdaten als Inline-Skript, Nonces würden statische Seiten verhindern.
const csp = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`, "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https:${isLocal ? ` ${supabase.origin}` : ''}`, "font-src 'self'",
  `connect-src 'self' ${supabase.origin} ${supabase.origin.replace('http', 'ws')}`, "frame-src 'none'", "object-src 'none'",
  "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join('; ');

const config: NextConfig = {
  poweredByHeader: false,
  // Titel und Canonical immer im <head>, nie nachgestreamt: viele KI-Crawler führen kein JavaScript aus.
  htmlLimitedBots: /.*/,
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  // Reicht die alten VITE_-Namen an den Browser weiter (nur Projekt-URL und öffentlicher anon-Schlüssel).
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY ?? '',
  },
  images: {
    remotePatterns: [
      { protocol: supabase.protocol.slice(0, -1) as 'http' | 'https', hostname: supabase.hostname, port: supabase.port, pathname: '/storage/v1/object/public/**' },
      { protocol: 'https', hostname: 'img.classistatic.de' },
    ],
    dangerouslyAllowLocalIP: isLocal, dangerouslyAllowSVG: isLocal, // nur für Testbilder der lokalen Attrappe
    formats: ['image/avif', 'image/webp'], qualities: [70], deviceSizes: [480, 828, 1200, 1920], imageSizes: [128, 320],
    minimumCacheTTL: 2_678_400,
  },
  async headers() {
    return [
      { source: '/:path*', headers: [
        { key: 'Content-Security-Policy', value: csp }, { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
        ...(isLocal ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000' }]),
      ] },
      // HTML und Markdown teilen sich die Adresse. Der Next-Server überschreibt Vary beim Rendern; ob Vercel es setzt,
      // nach dem Livegang prüfen. Richtig getrennt wird unabhängig davon in proxy.ts, vor dem Zwischenspeicher.
      { source: '/((?!_next/|api/|admin|marke/|md/|\\.well-known/).*)', headers: [{ key: 'Vary', value: 'Accept' }] },
      { source: '/marke/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ];
  },
  async redirects() {
    return ([['/showroom', '/fahrzeuge'], ['/gallery', '/galerie'], ['/contact', '/kontakt'], ['/faq', '/haeufige-fragen'], ['/legal', '/impressum']] as const)
      .map(([source, destination]) => ({ source, destination, statusCode: 301 as const }));
  },
};
export default config;
