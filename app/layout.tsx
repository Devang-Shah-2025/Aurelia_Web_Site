import type { Metadata, Viewport } from 'next';
import { Inter, Cormorant_Garamond, Playfair_Display, JetBrains_Mono } from 'next/font/google';
import { Providers } from '@/components/providers';
import { Toaster } from '@/components/ui/toaster';
import { MainLayout } from '@/components/layout/MainLayout';
import './globals.css';

// Font configuration
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
  preload: true,
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-playfair',
  display: 'swap',
  preload: true,
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'AURELIA JEWELS | Timeless Elegance, Crafted Forever',
    template: '%s | AURELIA JEWELS',
  },
  description: 'Discover exquisite diamond, gold, and gemstone jewellery. Handcrafted with precision. Free shipping, easy returns, lifetime warranty.',
  keywords: ['jewellery', 'diamond', 'gold', 'bridal', 'engagement rings', 'gemstones', 'luxury', 'handcrafted'],
  authors: [{ name: 'AURELIA JEWELS' }],
  creator: 'AURELIA JEWELS',
  publisher: 'AURELIA JEWELS',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'AURELIA JEWELS',
    title: 'AURELIA JEWELS | Timeless Elegance, Crafted Forever',
    description: 'Discover exquisite diamond, gold, and gemstone jewellery. Handcrafted with precision.',
    images: [
      {
        url: '/images/og-default.jpg',
        width: 1200,
        height: 630,
        alt: 'AURELIA JEWELS - Luxury Jewellery',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AURELIA JEWELS | Timeless Elegance, Crafted Forever',
    description: 'Discover exquisite diamond, gold, and gemstone jewellery.',
    images: ['/images/og-default.jpg'],
    creator: '@aureliajewels',
  },
  verification: {
    google: 'google-site-verification-code',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF7F2' },
    { media: '(prefers-color-scheme: dark)', color: '#0B0B0D' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const fontVariables = `${inter.variable} ${cormorant.variable} ${playfair.variable} ${jetbrains.variable}`;

  return (
    <html lang="en" className={`${fontVariables} antialiased`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://api.razorpay.com" />
        <link rel="dns-prefetch" href="https://api.stripe.com" />
        <link rel="preload" as="font" crossOrigin="anonymous" href="/fonts/cormorant.woff2" />
        <link rel="preload" as="font" crossOrigin="anonymous" href="/fonts/playfair.woff2" />
        <link rel="preload" as="font" crossOrigin="anonymous" href="/fonts/inter.woff2" />
      </head>
      <body className="bg-background text-foreground min-h-screen">
        <Providers>
          <MainLayout>
            {children}
          </MainLayout>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}