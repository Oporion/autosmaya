import type { Metadata } from 'next';
import { business } from './business.ts';
import { markdownPathOf } from './negotiate.ts';

export const pageMeta = (path: string, title: string, description: string, extra: Metadata = {}, image?: string): Metadata => ({
  title, description, alternates: { canonical: path, types: { 'text/markdown': markdownPathOf(path) } },
  openGraph: { title, description, url: path, siteName: business.name, locale: 'de_DE', type: 'website', images: image ? [{ url: image }] : [{ url: '/marke/teilen.png', width: 1200, height: 630, alt: business.claim }] },
  twitter: { card: 'summary_large_image' }, ...extra,
});
