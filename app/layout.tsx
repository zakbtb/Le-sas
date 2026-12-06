import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Le sas de Zak',
  description: 'Le sas : espace privé.',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  appleWebApp: { capable: true, title: 'Le sas', statusBarStyle: 'black-translucent' },
  icons: { icon: '/icone-192.png', apple: '/icone-180.png' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0B0B10' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-th="zak" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link id="polices" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;800&family=Oswald:wght@500;700&family=Manrope:wght@400;500;800&family=Lilita+One&family=Rubik:wght@400;500;800&family=Unbounded:wght@400;700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  )
}
