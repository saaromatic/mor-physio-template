# אתר מור מועלם, פיזיותרפיה ותנועה

עונים לסער תמיד בעברית. סער בונה את האתר עבור מור; שאלות למור עוברות דרך סער (docs/questions-for-mor.md).

## העסק
מור מועלם, פיזיותרפיסטית (BPT), בעלת מכון באלנבי 76 תל אביב. שלושה תחומים: המכון (רצפת אגן, בריאות האישה, פציעות ספורט ואורתופדיה, אנשי תנועה), קורסים וסדנאות (גמישות, סדנאות מזדמנות), ואונליין (קורס אנטומיה, הספר הדיגיטלי "האנטומיה והפיזיולוגיה של היוגה").
האתר הישן: https://morarchimedes.wixsite.com/website-2 (וויקס חינמי, לא מאונדקס: אין דירוג לשמר ואין צורך בהפניות).
המחקר המלא: docs/mor-site-research.md. כל הטקסט מהוויקס: docs/mor-wix-content.txt. צילומי הוויקס: docs/reference/.

## מותג ועיצוב (כיוון A "קליניקה חמה"; מחכה לאישור סופי של סער על דף הבית)
- צבעים (משתנים ב-src/styles/global.css): שמנת #FAF6EF, דיו #1D2B2C, משני #55615F, פטרול #1A6470 (כפתורים וקישורים), מרווה #DCE5DC (משטחים), אלמוג #B4502F (הדגשה, לא לטקסט על מרווה), טורקיז הלוגו #3AA9B5 לקישוט בלבד.
- פונט: Rubik לכל האתר, כולל כותרות (סער, 1.12.2026: "פונט יותר מזמין ופחות סאחי, כמו Rubik"; Frank Ruhl Libre ירד). פונטים מקומיים ב-public/fonts.
- כפתורים מלבניים (רדיוס 6px), קווים דקים, בלי צללים.
- שם: בכל האתר רק "מור מועלם" (סער, 1.12.2026: "שיהיה כתוב רק מור מועלם, בהמשך נטפל בזה"). בלי MorPhysioMove / wellmove בטקסט. מתחת לשם שורת תיאור "פיזיותרפיה ותנועה" (תיאור, לא שם מותג). השם יושב ב-settings/site.json.
- טלפון: 053-575-3645, זה שמופיע בגוגל (סער, 1.12.2026).

## כללי העיצוב של סער (חובה בכל עמוד)
- נייד קודם. רק ההירו גדול; שאר הסקשנים 48px ריווח.
- קבוצת כרטיסים עם טקסט → בנייד שורה שמחליקים, רק קצה הכרטיס הבא מציץ (בלי טקסט חתוך), נקודות מתחת. בלי כרטיסים חצי ריקים.
- טקסט ארוך → "להמשך קריאה" בנייד (הטקסט נשאר ב-DOM).
- טקסט 17px ומעלה, ניגודיות 4.5:1, H1 אחד, alt לכל תמונה, WebP, אזורי לחיצה 44px.
- מעט תמונות משניות בנייד (hide-mobile לתמונות קישוט).
- לפני כל הצגה לסער: `npm run check` (ניגודיות, axe WCAG 2.1 AA, WebKit בגודל iPhone 14, צילומים) ולהסתכל על הצילום המלא בנייד.

## טכנולוגיה
- Astro סטטי, RTL, עברית. Node 22.23.4 ומעלה (ב-package.json הסקריפטים מוסיפים את ~/.local/share/node-22/bin ל-PATH).
- תוכן נפרד מעיצוב: הכל ב-src/content (settings/site.json, pages, services, courses, workshops, reviews, faq). אף טקסט לא נכתב בתוך רכיב.
- סדנאות: קובץ JSON לכל סדנה ב-src/content/workshops עם date. סדנה שעברה נעלמת לבד (בבנייה וגם בדפדפן); בלי סדנאות עתידיות הסקשן לא מופיע. תבנית: _example.json (קובץ שמתחיל ב-_ לא נטען).
- זימון תורים: settings/site.json → booking. mode="embed": הכפתור "לקביעת תור" מוביל ל-/book, שם https://mor.kuze.co.il מוטמע ב-iframe עם קישור גיבוי לחלון חדש (סער, 1.12.2026: "תקשר את Kuze אם אתה לא מצליח להטמיע"). mode="link": הכפתור פותח את Kuze ישירות. ההתחברות בתוך ההטמעה עוד לא נבדקה באייפון אמיתי. תוכן ה-iframe מוחרג מבדיקת axe (צד שלישי).
- תוכן מהאינסטגרם: docs/instagram-findings.md, עם מקור ותאריך לכל פרט (שדה source בקובץ הסדנה).
- קישור לעמוד שעוד לא נבנה: live=false בקובץ התוכן, והכפתור מוביל בינתיים לטופס.
- הטופס לא שולח לשום מקום בשלב הזה (data-demo).
- noindex לכל האתר עד ההשקה: settings/site.json → noindex, ו-public/robots.txt.
- תמונות: המקור מוויקס ב-reference/wix-originals (לא ב-git, 30MB; אפשר להוריד שוב מ-static.wixstatic.com/media/<שם>~mv2.<סיומת>). `npm run images` ממיר ל-WebP ב-src/assets/images.

## חוקים
- **לא מעלים ולא קונים דומיין בלי ש סער כותב "תעלה" (כל העלאה בנפרד).**
- **Vercel (סער: "כן, תעלה ל-Vercel", 1.12.2026):** פרויקט saaromatic/mor-physio, כתובת https://mor-physio.vercel.app. העלאה: `scripts/deploy-vercel.sh` (בונה ומעלה את dist; אין בנייה ב-Vercel). noindex בשלוש שכבות: meta robots (settings/site.json → noindex), X-Robots-Tag ב-vercel.json, ו-robots.txt Disallow. התוכנית החינמית (Hobby) של Vercel מוגדרת לשימוש לא מסחרי: לפני ההשקה האמיתית לעבור ל-Pro או לאחסון אחר. אחרי העלאה: curl ל-/ ול-/book (200 + x-robots-tag) ו-`MOR_BASE=https://mor-physio.vercel.app node scripts/check-mobile.mjs / /book`.
- לא ממציאים עובדות רפואיות, מחירים, אנשי צוות, ביקורות או תאריכי סדנאות. מה שחסר → docs/questions-for-mor.md. טקסט מקצועי חדש מסומן "טיוטה לאישור מור" (שדה draft בקבצי התוכן).
- תוכן מהוויקס עובר כמו שהוא. "הצוות שלנו" בוויקס הוא טקסט תבנית (Ashley Jones...) ולא עובר.
- ב-~/Projects/shoshanit-landing וב-~/Projects/saar-yoga-seo רק קוראים.

## מצב (1.12.2026)
- בוצע: שלבים 1-3 (פרויקט, תשתית, בדיקות, דף בית מלא), החלטות סער (שם, טלפון, Kuze ב-/book, סדנה מהאינסטגרם), ועלה ל-Vercel (deploy ראשון 1.12.2026, mor-physio-e11aa3lrb; deploy שני 1.12.2026 עם כל העמודים ותמונות השיתוף, mor-physio-56zyeofbz, סער: "תעלה". נבדק חי: 9 כתובות 200 עם noindex, og:image נגיש, Course+FAQPage באנטומיה, check-mobile על האתר החי עבר). צילומים: docs/reference/screens/.
- בוצע (1.12.2026, סער: "תמשיך לעבוד"): כל העמודים מרשימת ההשקה (src/content/site/*.json, תבנית אחת src/pages/[slug].astro), עמודי SEO חדשים כשלד עם "טיוטה לאישור מור", JSON-LD (src/lib/schema.ts: MedicalClinic+Physiotherapy, Person, FAQPage רק לשאלות לא-טיוטה, Course, Book, Service, BreadcrumbList), sitemap.xml, llms.txt, ותמונות שיתוף לכל עמוד.
- תמונות שיתוף (וואטסאפ): `npm run og` יוצר public/og/<עמוד>.jpg (1200x630) מכותרת העמוד ותמונת ההירו. אחרי שינוי כותרת או תמונה: להריץ שוב, ולהעלות את ?v= ב-Layout.astro כדי שוואטסאפ יטען מחדש.
- מחכה: טקסטים של מור (docs/questions-for-mor.md), חיבור הטופס, דומיין.

## העברה למור (19.12.2026)
- סער החליט: הכל עובר לחשבונות של מור (GitHub פרטי `mor-physio` ו-Vercel שלה עם חיבור Git). מור עורכת עם Grok Bot שמחובר לריפו.
- למור אין GitHub, והיא לא טכנית. היא פותחת GitHub ויוצרת ריפו פרטי מהתבנית הציבורית הזמנית `saaromatic/mor-physio-template`, שמכילה snapshot בלי היסטוריה. את התבנית מוחקים אחרי שמור יצרה את הריפו.
- סער: Vercel לא חובה למור. אפשרות א: מור מוסיפה את `saaromatic` כ-collaborator, וסער מחבר את הריפו שלה ל-Vercel שלו. שימו לב: ב-Hobby, דיפלוי מריפו פרטי של מישהו אחר, או מ-commit של בוט, עלול להיחסם, ואז צריך Pro. אפשרות ב: מור פותחת Vercel משלה ומייבאת.
- כל שינוי של הבוט עובר ב-branch ו-Pull Request, Vercel נותן תצוגה מקדימה, ורק מור ממזגת ל-main.
- הוראות לבוט: `AGENTS.md` (מותר לשנות רק את `src/content`). מדריך למור: `docs/mor-guide.md`.
- `vercel.json` מגדיר בנייה ב-Vercel (`npm ci`, `npm run build`, `dist`). אחרי המעבר ל-Git לא משתמשים ב-`scripts/deploy-vercel.sh`.
- עמוד בלי `public/og/<slug>.jpg` מקבל את `og.defaultImage`.
- עוד לא בוצע: מור יוצרת את הריפו מהתבנית, מוחקים את התבנית הזמנית, ומחברים את הריפו שלה ל-Vercel.

## פקודות
- `npm run dev` / `npm run preview`: http://127.0.0.1:4331
- `npm run check`: בנייה + כל הבדיקות + צילומים (reports/screens)
- `scripts/deploy-vercel.sh`: העלאה ל-Vercel (רק אחרי "תעלה")
- `npm run check -- /clinic`: עמוד מסוים (רשימת העמודים: scripts/pages.mjs)
