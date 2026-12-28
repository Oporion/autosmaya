import type { Metadata } from 'next';
import { business } from './business.ts';
import { markdownPathOf } from './negotiate.ts';

export const pageMeta = (path: string, title: string, description: string, extra: Metadata = {}): Metadata => ({
  title, description, alternates: { canonical: path, types: { 'text/markdown': markdownPathOf(path) } },
  openGraph: { title, description, url: path, siteName: business.name, locale: 'de_DE', type: 'website' }, ...extra,
});
