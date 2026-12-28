import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Toaster } from 'react-hot-toast';
import './admin.css';

const archivo = localFont({ src: '../fonts/archivo.woff2', variable: '--font-archivo', weight: '400 800', display: 'swap' });
export const metadata: Metadata = { title: 'Verwaltung | Autosmaya', robots: { index: false, follow: false }, icons: { icon: '/marke/icon.svg' } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="de" className={archivo.variable}><body>{children}<Toaster position="top-center" /></body></html>;
}
