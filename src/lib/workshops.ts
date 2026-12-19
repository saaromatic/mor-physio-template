// סדנאות עם תאריך: מוצגות רק סדנאות שעוד לא עברו, לפי שעון ישראל.
// הסינון רץ פעמיים: בזמן הבנייה (כאן), ובדפדפן (data-until בשורה, ראו Layout) כדי שסדנה תיעלם
// גם אם האתר לא נבנה מחדש אחרי התאריך.
import { getCollection } from 'astro:content';

export const todayIL = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date());

export async function upcomingWorkshops() {
  const today = todayIL();
  return (await getCollection('workshops'))
    .map((w) => ({ ...w.data, until: w.data.endDate ?? w.data.date }))
    .filter((w) => w.until >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export const dateLabel = (iso: string) =>
  new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
export const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat('he-IL', { weekday: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
