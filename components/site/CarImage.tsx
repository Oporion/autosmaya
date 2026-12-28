import Image from 'next/image';
import { SUPABASE_URL } from '@/lib/env.ts';

const optimizable = (src: string) => src.startsWith(`${SUPABASE_URL}/storage/v1/object/public/`) || src.startsWith('https://img.classistatic.de/');

type Props = { src?: string; alt: string; sizes: string; priority?: boolean };
/** Füllt den umgebenden Rahmen (.bild). Fremde Bildserver laufen ungeprüft durch, statt die Seite abzubrechen. */
export function CarImage({ src, alt, sizes, priority }: Props) {
  if (!src) return <span className="kein-bild">Noch kein Foto</span>;
  // eslint-disable-next-line @next/next/no-img-element
  if (!optimizable(src)) return <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" />;
  return <Image src={src} alt={alt} fill sizes={sizes} quality={70} {...(priority ? { preload: true, fetchPriority: 'high' as const } : {})} />;
}
