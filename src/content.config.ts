// תוכן נפרד מעיצוב: כל הטקסטים, התמונות, הקישורים והפרטים יושבים ב-src/content, אף פעם לא בתוך רכיבים.
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// קובץ שמתחיל ב-_ הוא תבנית לדוגמה ולא נטען לאתר
const files = (dir: string) => glob({ pattern: '[^_]*.json', base: `./src/content/${dir}` });

const link = z.object({ label: z.string(), href: z.string() });
// live=false: העמוד עוד לא נבנה, והכפתור מוביל בינתיים לטופס יצירת הקשר
const pageLink = link.extend({ live: z.boolean().default(false) });

const settings = defineCollection({
  loader: files('settings'),
  schema: z.object({
    noindex: z.boolean(), // true עד ההשקה: כל האתר מסומן noindex
    siteUrl: z.string(), // יוחלף כשייבחר דומיין
    brandName: z.string(),
    brandLatin: z.string(),
    tagline: z.string(),
    owner: z.string(),
    phoneDisplay: z.string(),
    phoneHref: z.string(),
    email: z.string(),
    address: z.object({ street: z.string(), city: z.string(), note: z.string().optional() }),
    mapsHref: z.string(),
    // זימון תורים: היום קישור. mode="embed" שמור להטמעה בעתיד, בלי לשנות רכיבים
    booking: z.object({
      label: z.string(), href: z.string(),
      // link = הכפתור פותח את Kuze בחלון חדש. embed = הכפתור מוביל לעמוד /book שבו המערכת מוטמעת
      mode: z.enum(['link', 'embed']),
      page: z.object({ path: z.string(), title: z.string(), lead: z.string(), frameTitle: z.string(), fallback: z.string(), seoTitle: z.string(), seoDescription: z.string() }),
    }),
    instagram: z.array(link),
    whatsappHref: z.string().optional(), // ריק עד שמור מאשרת (docs/questions-for-mor.md)
    nav: z.array(link),
    footer: z.object({ legal: z.array(pageLink), note: z.string(), groups: z.array(z.object({ title: z.string(), links: z.array(link) })) }),
    // תמונת שיתוף (וואטסאפ, פייסבוק): נוצרת ב-scripts/build-og.mjs לכל עמוד, public/og/<שם>.jpg
    og: z.object({ siteName: z.string(), locale: z.string(), defaultImage: z.string() }),
    ui: z.object({
      skip: z.string(), menu: z.string(), readMore: z.string(), readLess: z.string(),
      prev: z.string(), next: z.string(), newTab: z.string(), draft: z.string(),
      home: z.string(), breadcrumbs: z.string(), faqTitle: z.string(),
    }),
  }),
});

const pages = defineCollection({
  loader: files('pages'),
  schema: ({ image }) => z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    hero: z.object({
      eyebrow: z.string(), title: z.string(), lead: z.string(),
      image: image(), imageAlt: z.string(),
      secondary: link,
    }),
    areas: z.object({
      title: z.string(), lead: z.string(),
      items: z.array(z.object({
        id: z.string(), title: z.string(), text: z.string(),
        image: image(), imageAlt: z.string(), imagePosition: z.string().optional(),
        sub: z.array(z.object({ title: z.string(), text: z.string(), href: z.string().optional() })).optional(),
        link: pageLink,
      })),
    }),
    workshops: z.object({ title: z.string(), lead: z.string(), cta: z.string() }),
    about: z.object({
      title: z.string(), paragraphs: z.array(z.string()).min(1),
      image: image(), imageAlt: z.string(), more: link.optional(),
    }),
    contact: z.object({
      title: z.string(), lead: z.string(),
      fields: z.object({ name: z.string(), phone: z.string(), email: z.string() }),
      submit: z.string(), required: z.string(), notConnected: z.string(),
      detailsTitle: z.string(),
      labels: z.object({ address: z.string(), phone: z.string(), email: z.string(), instagram: z.string() }),
    }),
  }),
});

// עמודי האתר (חוץ מדף הבית). כל עמוד = קובץ JSON אחד; הנתיב נקבע לפי שם הקובץ (clinic.json → /clinic).
// draft=true על סקשן: "טיוטה לאישור מור" (מסומן בבירור בעמוד). draft=true על העמוד: שלד SEO שמחכה לטקסט של מור.
const sectionBase = { id: z.string().optional(), title: z.string(), lead: z.string().optional(), draft: z.boolean().default(false), tone: z.enum(['plain', 'sage']).default('plain') };
const site = defineCollection({
  loader: files('site'),
  schema: ({ image }) => z.object({
    order: z.number(),
    crumb: z.string(), // שם קצר לפירורי הלחם ולקישורים
    draft: z.boolean().default(false),
    seo: z.object({ title: z.string(), description: z.string() }),
    schema: z.enum(['none', 'service', 'about', 'course', 'book', 'contact', 'collection']).default('none'),
    hero: z.object({
      eyebrow: z.string().optional(), title: z.string(), lead: z.string().optional(),
      image: image().optional(), imageAlt: z.string().optional(), imagePosition: z.string().optional(),
      cta: z.enum(['book', 'contact', 'course', 'none']).default('book'),
    }),
    course: z.object({ hours: z.number().optional(), chapters: z.number().optional(), buyHref: z.string().optional(), buyLabel: z.string() }).optional(),
    sections: z.array(z.discriminatedUnion('type', [
      // פסקאות. בנייד: הפסקה הראשונה גלויה, השאר מאחורי "להמשך קריאה"
      z.object({ type: z.literal('text'), ...sectionBase, paragraphs: z.array(z.string()).min(1), visible: z.number().default(1),
        image: image().optional(), imageAlt: z.string().optional() }),
      // שורות צפופות: כותרת + טקסט קצר (בלי כרטיסים גבוהים)
      z.object({ type: z.literal('items'), ...sectionBase, numbered: z.boolean().default(false),
        items: z.array(z.object({ title: z.string(), text: z.string().optional(), href: z.string().optional() })).min(1) }),
      // תחומי טיפול / כלים מתוך src/content/services
      z.object({ type: z.literal('services'), ...sectionBase, kind: z.enum(['field', 'tool']) }),
      // שאלות נפוצות מתוך src/content/faq לפי page
      z.object({ type: z.literal('faq'), ...sectionBase, page: z.string() }),
      // סדנאות עתידיות (נעלמות לבד אחרי התאריך)
      z.object({ type: z.literal('workshops'), ...sectionBase, empty: z.string(), cta: z.string() }),
      // פס קריאה לפעולה: זימון / יצירת קשר
      z.object({ type: z.literal('cta'), ...sectionBase, text: z.string().optional(), button: z.enum(['book', 'contact', 'course']).default('book') }),
      // טופס יצירת הקשר ופרטי המכון (אותו תוכן כמו בדף הבית)
      z.object({ type: z.literal('contact'), ...sectionBase }),
    ])),
  }),
});

// תחומי טיפול וכלים טיפוליים של המכון
const services = defineCollection({
  loader: files('services'),
  schema: z.object({
    kind: z.enum(['field', 'tool']),
    order: z.number(),
    title: z.string(),
    text: z.array(z.string()).default([]),
    href: z.string().optional(), // עמוד ייעודי
    draft: z.boolean().default(false), // טיוטה לאישור מור
  }),
});

const courses = defineCollection({
  loader: files('courses'),
  schema: z.object({
    kind: z.enum(['online-course', 'book', 'in-person']),
    order: z.number(),
    title: z.string(),
    summary: z.string(),
    buyHref: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

// סדנאות עם תאריך: סדנה שהתאריך שלה עבר לא מוצגת (ראו src/lib/workshops.ts)
const workshops = defineCollection({
  loader: files('workshops'),
  schema: z.object({
    title: z.string(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // YYYY-MM-DD
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    time: z.string().optional(),
    place: z.string(),
    summary: z.string(),
    price: z.string().optional(),
    signupHref: z.string().optional(),
    source: z.string().optional(), // מאיפה הפרטים נלקחו (לא מוצג באתר)
    pages: z.array(z.string()).default(['home', 'flexibility']), // באילו עמודים להציג
  }),
});

const reviews = defineCollection({
  loader: files('reviews'),
  schema: z.object({ name: z.string(), text: z.string(), source: z.string(), date: z.string().optional() }),
});

const faq = defineCollection({
  loader: files('faq'),
  schema: z.object({
    page: z.string(), order: z.number(),
    source: z.string().optional(),
    question: z.string(), answer: z.array(z.string()),
    draft: z.boolean().default(false),
  }),
});

export const collections = { settings, pages, site, services, courses, workshops, reviews, faq };
