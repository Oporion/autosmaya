import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/business.ts';
import { getStockForStaticPage } from '@/lib/stock.ts';

export const revalidate = 300;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cars = (await getStockForStaticPage()).vehicles.filter((v) => v.status === 'available'); const latest = cars.map((v) => v.updatedAt).sort().at(-1);
  return [
    ...['/', '/fahrzeuge'].map((p) => ({ url: `${SITE_URL}${p}`, ...(latest && { lastModified: latest }) })),
    ...['/fahrzeugankauf', '/service', '/haeufige-fragen', '/kontakt', '/impressum', '/datenschutz', '/agb'].map((p) => ({ url: `${SITE_URL}${p}` })),
    ...cars.map((v) => ({ url: `${SITE_URL}${v.path}`, lastModified: v.updatedAt, images: v.images.slice(0, 5).map((u) => u.replace(/&/g, '&amp;')) })),
  ];
}
