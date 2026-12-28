import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Listener } from '@/components/site/client.tsx';
import { Footer, Header } from '@/components/site/Chrome.tsx';
import { JsonLd } from '@/components/site/JsonLd.tsx';
import { WebMcp } from '@/components/site/WebMcp.tsx';
import { AGENT_HINTS, business, SITE_URL } from '@/lib/business.ts';
import { siteGraph } from '@/lib/jsonld.ts';
import { zeitSkript } from '@/lib/zeit.ts';
import './site.css';

const archivo = localFont({ src: '../fonts/archivo.woff2', variable: '--schrift', weight: '400 800', display: 'swap', declarations: [{ prop: 'font-stretch', value: '100% 125%' }], fallback: ['Arial', 'sans-serif'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL), applicationName: business.name,
  title: { default: 'Gebrauchtwagen in Dortmund kaufen und verkaufen | Autosmaya', template: '%s | Autosmaya' },
  icons: { icon: [{ url: '/marke/icon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico', sizes: '48x48' }] },
  formatDetection: { telephone: false },
  other: Object.fromEntries(Object.entries(AGENT_HINTS).map(([k, v]) => [`agent:${k}`, v])),
};
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={archivo.variable} data-zeit="tag" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: zeitSkript }} /></head>
      <body>
        <a className="sprung" href="#inhalt">Zum Inhalt</a>
        <Header /><main id="inhalt" tabIndex={-1}>{children}</main><Footer />
        <Listener /><WebMcp /><JsonLd data={siteGraph()} />
      </body>
    </html>
  );
}
