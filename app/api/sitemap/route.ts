import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://aureliajewels.com';
    
    // Fetch dynamic data
    const [products, categories, collections, blogPosts, stores] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true, publishedAt: { not: null, lte: new Date() } },
        select: { slug: true, updatedAt: true },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.collection.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogPost.findMany({
        where: { status: 'PUBLISHED' },
        select: { slug: true, updatedAt: true },
      }),
      prisma.store.findMany({
        where: { isActive: true },
        select: { code: true, updatedAt: true },
      }),
    ]);

    const staticPages = [
      { url: '', changefreq: 'daily', priority: 1.0 },
      { url: '/shop', changefreq: 'daily', priority: 0.9 },
      { url: '/collections', changefreq: 'weekly', priority: 0.9 },
      { url: '/showroom', changefreq: 'monthly', priority: 0.8 },
      { url: '/floor-plan', changefreq: 'monthly', priority: 0.7 },
      { url: '/appointments', changefreq: 'weekly', priority: 0.8 },
      { url: '/custom-design', changefreq: 'monthly', priority: 0.7 },
      { url: '/journal', changefreq: 'daily', priority: 0.8 },
      { url: '/stores', changefreq: 'monthly', priority: 0.6 },
      { url: '/about', changefreq: 'monthly', priority: 0.5 },
      { url: '/contact', changefreq: 'monthly', priority: 0.5 },
      { url: '/faq', changefreq: 'monthly', priority: 0.5 },
      { url: '/shipping', changefreq: 'monthly', priority: 0.5 },
      { url: '/returns', changefreq: 'monthly', priority: 0.5 },
      { url: '/warranty', changefreq: 'monthly', priority: 0.5 },
      { url: '/size-guide', changefreq: 'monthly', priority: 0.5 },
      { url: '/gold-rates', changefreq: 'daily', priority: 0.7 },
      { url: '/loyalty', changefreq: 'monthly', priority: 0.5 },
      { url: '/gold-savings', changefreq: 'monthly', priority: 0.5 },
      { url: '/old-gold-exchange', changefreq: 'monthly', priority: 0.5 },
    ];

    const productUrls = products.map(p => ({
      url: `/product/${p.slug}`,
      changefreq: 'weekly',
      priority: 0.8,
      lastmod: p.updatedAt.toISOString(),
    }));

    const categoryUrls = categories.map(c => ({
      url: `/shop/category/${c.slug}`,
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: c.updatedAt.toISOString(),
    }));

    const collectionUrls = collections.map(c => ({
      url: `/collections/${c.slug}`,
      changefreq: 'weekly',
      priority: 0.8,
      lastmod: c.updatedAt.toISOString(),
    }));

    const blogUrls = blogPosts.map(p => ({
      url: `/journal/${p.slug}`,
      changefreq: 'monthly',
      priority: 0.6,
      lastmod: p.updatedAt.toISOString(),
    }));

    const storeUrls = stores.map(s => ({
      url: `/stores/${s.code}`,
      changefreq: 'monthly',
      priority: 0.5,
      lastmod: s.updatedAt.toISOString(),
    }));

    const allUrls = [
      ...staticPages,
      ...productUrls,
      ...categoryUrls,
      ...collectionUrls,
      ...blogUrls,
      ...storeUrls,
    ];

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${allUrls.map(page => `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${page.lastmod || new Date().toISOString()}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}${page.url}" />
    <xhtml:link rel="alternate" hreflang="hi" href="${baseUrl}/hi${page.url}" />
    <xhtml:link rel="alternate" hreflang="gu" href="${baseUrl}/gu${page.url}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}${page.url}" />
  </url>`).join('\n')}
</urlset>`;

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      },
    });
  } catch (error) {
    console.error('Sitemap generation error:', error);
    return new NextResponse('Error generating sitemap', { status: 500 });
  }
}