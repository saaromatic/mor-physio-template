// נגישות אוטומטית: axe-core לפי WCAG 2.1 AA (ת"י 5568), בנייד ובמחשב, ועוד מה ש-axe לא בודק:
// מקלדת (דלג לתוכן), הגדלה ל-200% בלי גלילה לצדדים, H1 אחד, alt לכל תמונה, טקסט 17px ומעלה.
// השרת צריך לרוץ (npm run preview) או דרך npm run check. לא מחליף בדיקה עם קורא מסך אמיתי.
import { chromium, devices } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { BASE, PAGES } from './pages.mjs';
const b = await chromium.launch(); let problems = 0;
const report = (name, list) => { problems += list.length; console.log(`${list.length ? '✗' : '✓'} ${name}`); list.forEach((x) => console.log('    ' + x)); };
for (const [mode, opts] of [['נייד', devices['iPhone 14']], ['מחשב', { viewport: { width: 1280, height: 900 } }], ['200%', { viewport: { width: 640, height: 900 } }]]) {
  const ctx = await b.newContext(opts);
  for (const path of PAGES) {
    const p = await ctx.newPage();
    await p.goto(BASE + encodeURI(path), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    const out = [];
    if (mode !== '200%') {
      const res = await new AxeBuilder({ page: p }).exclude('iframe') /* תוכן של צד שלישי (Kuze) לא בשליטתנו */.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
      for (const vio of res.violations) out.push(`axe ${vio.id} (${vio.impact}): ${vio.help} → ${vio.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
      // גם כשהתפריט בנייד פתוח
      if (mode === 'נייד') {
        await p.locator('.nav-toggle').click();
        const r2 = await new AxeBuilder({ page: p }).include('.site-top').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        for (const vio of r2.violations) out.push(`axe (תפריט פתוח) ${vio.id}: ${vio.help} → ${vio.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
        await p.locator('.nav-toggle').click();
      }
    }
    out.push(...await p.evaluate((mode) => {
      const o = []; const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !e.closest('[hidden],.sr-only,.skip-link'); };
      if (document.documentElement.scrollWidth > innerWidth + 1) o.push(`גלילה לצדדים: ${document.documentElement.scrollWidth}px ברוחב ${innerWidth}`);
      if (mode === '200%') return o;
      const h1 = document.querySelectorAll('h1').length; if (h1 !== 1) o.push(`${h1} כותרות H1 (צריך אחת)`);
      document.querySelectorAll('img').forEach((i) => { if (!i.hasAttribute('alt')) o.push('תמונה בלי alt: ' + i.src.slice(-40)); });
      const small = new Set();
      document.querySelectorAll('body *').forEach((el) => {
        if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && vis(el) && parseFloat(getComputedStyle(el).fontSize) < 17) small.add(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} (${getComputedStyle(el).fontSize}) "${el.textContent.trim().slice(0, 24)}"`);
      });
      small.forEach((s) => o.push('טקסט קטן מ-17px: ' + s));
      if (!document.querySelector('meta[name=description]')?.content) o.push('אין meta description');
      if (document.documentElement.lang !== 'he' || document.documentElement.dir !== 'rtl') o.push('lang/dir לא מוגדרים he/rtl');
      return o;
    }, mode));
    if (mode === 'מחשב') {
      await p.keyboard.press('Tab');
      const first = await p.evaluate(() => document.activeElement?.className);
      if (first !== 'skip-link') out.push(`הטאב הראשון מגיע ל-"${first}" ולא לקישור הדילוג`);
      else {
        if (!(await p.evaluate(() => document.activeElement.getBoundingClientRect().top >= 0))) out.push('קישור הדילוג לא נראה כשהוא במיקוד');
        await p.keyboard.press('Enter');
        if (!(await p.evaluate(() => document.activeElement?.id === 'main-content' || !!document.activeElement?.closest('main')))) out.push('Enter על קישור הדילוג לא מעביר מיקוד ל-main');
      }
    }
    report(`${path} (${mode})`, out);
    await p.close();
  }
  await ctx.close();
}
await b.close();
console.log(problems ? `\n✗ ${problems} בעיות נגישות` : '\n✓ axe (WCAG 2.1 AA), מקלדת, 200%, H1, alt וגודל טקסט: הכל תקין');
process.exit(problems ? 1 : 0);
