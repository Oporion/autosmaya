import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Listener } from '@/components/site/client.tsx';
import { Footer, Header } from '@/components/site/Chrome.tsx';
import { JsonLd } from '@/components/site/JsonLd.tsx';
import { WebMcp } from '@/components/site/WebMcp.tsx';
import { business, SITE_URL } from '@/lib/business.ts';
import { siteGraph } from '@/lib/jsonld.ts';
import './site.css';

const archivo = localFont({ src: '../fonts/archivo.woff2', variable: '--schrift', weight: '400 800', display: 'swap', declarations: [{ prop: 'font-stretch', value: '100% 125%' }], fallback: ['Arial', 'sans-serif'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL), applicationName: business.name,
  title: { default: 'Gebrauchtwagen in Dortmund kaufen und verkaufen | Autosmaya', template: '%s | Autosmaya' },
  icons: { icon: [{ url: '/marke/icon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico', sizes: '48x48' }] },
  formatDetection: { telephone: false },
  // Hinweis auf den Suchendpunkt für KI-Agenten. Konvention aus der Cloudflare-Beta, noch kein Standard (docs/AI_SEARCH_ENDPOINT.md).
  other: { 'agent:instructions': 'Fahrzeugbestand und Seiten durchsuchen. Antwort als Markdown, nur lesend.', 'agent:endpoint': `${SITE_URL}/.well-known/search?q={query}`, 'agent:method': 'GET', 'agent:documentation': `${SITE_URL}/llms.txt` },
};
export const viewport: Viewport = { themeColor: '#0a0a0b', width: 'device-width', initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={archivo.variable}>
      <body>
        <a className="sprung" href="#inhalt">Zum Inhalt</a>
        <Header /><main id="inhalt" tabIndex={-1}>{children}</main><Footer />
        <Listener /><WebMcp /><JsonLd data={siteGraph()} />
      </body>
    </html>
  );
}
