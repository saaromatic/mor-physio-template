import { getEntry } from 'astro:content';
export const getSite = async () => (await getEntry('settings', 'site'))!.data;
// קישור לעמוד שעוד לא נבנה מוביל בינתיים לטופס יצירת הקשר
export const hrefOf = (l: { href: string; live?: boolean }) => (l.live === false ? '/#contact' : l.href);
