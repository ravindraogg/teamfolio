import { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://teamfolio.app';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard/', '/profile/', '/checkout/', '/oauth-callback/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
