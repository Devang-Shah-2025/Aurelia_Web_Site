import { NextResponse } from 'next/server';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://aureliajewels.com';

  const robots = `User-agent: *
Allow: /

# Disallow private/admin areas
Disallow: /admin/
Disallow: /staff/
Disallow: /api/
Disallow: /account/
Disallow: /checkout/
Disallow: /cart/
Disallow: /wishlist/
Disallow: /search?
Disallow: /_next/
Disallow: /static/
Disallow: /*.json$
Disallow: /*.xml$

# Crawl-delay for respectful crawling
Crawl-delay: 10

# Sitemap
Sitemap: ${baseUrl}/sitemap.xml

# Host
Host: ${baseUrl.replace('https://', '')}
`;

  return new NextResponse(robots, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}