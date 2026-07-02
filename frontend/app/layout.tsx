import type { Metadata, Viewport } from 'next';
import './globals.css';
import ThemeRegistry from '../theme/ThemeRegistry';
import { AuthProvider } from '../context/AuthContext';
import { Agentation } from "agentation";

const APP_NAME = 'Teamfolio';
const APP_DESCRIPTION = 'Create and share stunning portfolio showcase pages for your hackathon projects instead of simple resume bullets.';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#1F1F1E' },
    { media: '(prefers-color-scheme: light)', color: '#F3F4F6' },
  ],
};

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} | Hackathon Team Showcase`,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: 'default',
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: 'website',
    siteName: APP_NAME,
    title: `${APP_NAME} | Hackathon Team Showcase`,
    description: APP_DESCRIPTION,
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://teamfolio.app',
    locale: 'en_US',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: APP_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${APP_NAME} | Hackathon Team Showcase`,
    description: APP_DESCRIPTION,
    images: ['/og-image.png'],
    creator: '@teamfolio',
  },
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
  category: 'technology',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: APP_NAME,
    description: APP_DESCRIPTION,
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://teamfolio.app',
    applicationCategory: 'Portfolio',
    operatingSystem: 'All',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body>
        <ThemeRegistry>
          <AuthProvider>
            {children}
            {process.env.NODE_ENV === 'development' && <Agentation />}
          </AuthProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
