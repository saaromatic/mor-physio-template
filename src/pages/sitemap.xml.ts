// מפת האתר: דף הבית, /book וכל עמודי src/content/site. (בזמן ה-preview האתר עדיין noindex)
import { getCollection } from 'astro:content';
import { getSite } from '../lib/site';
export async function GET() {
  const site = await getSite();
  const pages = (await getCollection('site')).sort((a, b) => a.data.order - b.data.order).map((e) => `/${e.id}`);
  const urls = ['/', ...pages, site.booking.page.path].map((p) => `  <url><loc>${new URL(p, site.siteUrl).href}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
