// llms.txt: תקציר האתר לכלי AI (שם, פרטים, עמודים). נבנה מאותם קבצי תוכן.
import { getCollection, getEntry } from 'astro:content';
import { getSite } from '../lib/site';
export async function GET() {
  const site = await getSite();
  const home = (await getEntry('pages', 'home'))!.data;
  const pages = (await getCollection('site')).sort((a, b) => a.data.order - b.data.order);
  const line = (title: string, path: string, desc: string) => `- [${title}](${new URL(path, site.siteUrl).href}): ${desc}`;
  const body = [
    `# ${site.brandName}, ${site.tagline}`,
    '',
    `> ${home.seo.description}`,
    '',
    `- כתובת: ${site.address.street}, ${site.address.city}`,
    `- טלפון: ${site.phoneDisplay}`,
    `- אימייל: ${site.email}`,
    `- קביעת תור: ${site.booking.href}`,
    '',
    '## אודות',
    '',
    home.about.paragraphs.join('\n\n'),
    '',
    '## עמודים',
    '',
    line('דף הבית', '/', home.seo.description),
    ...pages.filter((p) => !p.data.draft).map((p) => line(p.data.crumb, `/${p.id}`, p.data.seo.description)),
    '',
    '## עמודים בהכנה',
    '',
    ...pages.filter((p) => p.data.draft).map((p) => line(p.data.crumb, `/${p.id}`, p.data.seo.description)),
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
