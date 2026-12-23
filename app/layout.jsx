import localFont from 'next/font/local';
import './globals.css';

const manrope = localFont({ src: './fonts/Manrope.ttf', variable: '--font-latin', display: 'swap', weight: '200 800' });
const arabic = localFont({
  src: './fonts/IBMPlexSansArabic-SemiBold.woff2',
  variable: '--font-arabic', display: 'swap', weight: '600',
  adjustFontFallback: false,
});

export const metadata = {
  title: 'Saif Learn French · Un peu chaque jour',
  description: 'Écoutez, imitez, mémorisez et prenez la parole. Votre parcours de français, avec une aide en arabe.',
  applicationName: 'Saif Learn French',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Saif Learn French', statusBarStyle: 'default' },
  icons: { icon: '/learn-french-logo.png', apple: '/learn-french-logo.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff' };

export default function RootLayout({ children }) {
  return <html lang="fr" className={`${manrope.variable} ${arabic.variable}`}><body>{children}</body></html>;
}

