// "החוקיות של הנייד" של סער, במנוע של Safari (WebKit) בגודל iPhone 14 (390x844).
// נייד קודם, רק ההירו גדול, סקשנים של 48px, בלי ערימות של כרטיסים ארוכים, בלי כרטיסים חצי ריקים,
// בלי גלילה לצדדים, כפתורים בשורה אחת, מעט תמונות משניות, אזורי לחיצה 44px.
import { webkit, devices } from 'playwright';
import { BASE, PAGES } from './pages.mjs';
const SCREEN = 844, MAX_SCREENS = 13.5, MAX_SECTION = 1.45 * SCREEN;
const b = await webkit.launch(); let problems = 0;
for (const path of PAGES) {
  const c = await b.newContext({ ...devices['iPhone 14'] }); const p = await c.newPage();
  await p.goto(BASE + encodeURI(path), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
  await p.waitForTimeout(500);
  const r = await p.evaluate(({ MAX_SECTION }) => {
    const out = []; const vis = (e) => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.offsetParent !== null && !e.closest('.sr-only'); };
    const label = (s) => (s?.querySelector('h1,h2')?.textContent || '').trim().slice(0, 30);
    const secs = [...document.querySelectorAll('main > section')].filter(vis);
    secs.forEach((s, i) => {
      const form = s.querySelector('form'); const h = s.offsetHeight - (form ? form.offsetHeight : 0);
      if (i > 0 && h > MAX_SECTION) out.push(`סקשן ארוך (${h}px${form ? ' בלי הטופס' : ''}): ${label(s)}`);
      if (i > 0) { const cs = getComputedStyle(s); for (const side of ['paddingTop', 'paddingBottom']) if (parseFloat(cs[side]) !== 48) out.push(`ריווח סקשן ${cs[side]} במקום 48px: ${label(s)}`); }
    });
    const cardSel = '.card, .review';
    new Set([...document.querySelectorAll(cardSel)].filter(vis).map((c) => c.parentElement)).forEach((par) => {
      const cards = [...par.children].filter((c) => c.matches(cardSel) && vis(c)); if (cards.length < 3) return;
      const stacked = cards.every((c, k) => k === 0 || c.getBoundingClientRect().top >= cards[k - 1].getBoundingClientRect().bottom - 2);
      if (stacked && cards.filter((c) => c.offsetHeight > 190).length >= 3) out.push(`ערימה של ${cards.length} כרטיסים ארוכים (במקום שורה שמחליקים): ${label(par.closest('section'))}`);
      // שורה שמחליקים: כרטיסים בגובה דומה, אחרת נשאר רווח ריק מתחת לכרטיס הנמוך
      const hs = cards.map((c) => { const k = [...c.querySelectorAll('.card-body > *')]; return k.length ? Math.round(k.at(-1).getBoundingClientRect().top - k.at(-2).getBoundingClientRect().bottom) : 0; }); // הרווח מעל הכפתור בכל כרטיס if (!stacked && Math.max(...hs) > 48) out.push(`רווח ריק בכרטיס בשורה שמחליקים (${hs.join(', ')}px): ${label(par.closest('section'))}`);
      // שורה שמחליקים: רק קצה הכרטיס הבא מציץ (עד 24px), בלי טקסט חתוך
      const peek = innerWidth - cards[1].getBoundingClientRect().right; const edge = cards[1].getBoundingClientRect().right;
      const pad = parseFloat(getComputedStyle(cards[1].querySelector('.card-body') || cards[1]).paddingRight);
      if (!stacked && edge > pad && edge < innerWidth * 0.5) out.push(`הכרטיס הבא מציץ יותר מדי, טקסט חתוך בקצה (${Math.round(edge)}px): ${label(par.closest('section'))}`);
    });
    document.querySelectorAll(cardSel).forEach((c) => {
      if (!vis(c) || c.offsetHeight < 160) return;
      const kids = [...c.querySelectorAll('*')].filter((k) => vis(k) && !k.children.length); if (!kids.length) return;
      const top = Math.min(...kids.map((k) => k.getBoundingClientRect().top)), bottom = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom));
      const used = (bottom - top) / c.offsetHeight;
      if (used < 0.6) out.push(`כרטיס חצי ריק (${Math.round(100 * used)}% תוכן): ${c.textContent.trim().slice(0, 30)}`);
    });
    document.querySelectorAll('.btn').forEach((bt) => { if (!vis(bt) || bt.closest('[data-swipe]')) return; const rr = bt.getBoundingClientRect();
      if (bt.offsetHeight > 56 || rr.right > innerWidth + 1 || rr.left < -1) out.push(`כפתור שבור/חורג: ${bt.textContent.trim().slice(0, 30)}`); });
    document.querySelectorAll('a[href], button, summary, label.nav-toggle, input:not([type=checkbox])').forEach((e) => { if (!vis(e)) return; const rr = e.getBoundingClientRect();
      if (rr.height < 44 && rr.width > 0) out.push(`אזור לחיצה נמוך מ-44px (${Math.round(rr.height)}px): ${(e.textContent || e.name || '').trim().slice(0, 30)}`); });
    document.querySelectorAll('h1,h2,h3,p,li,dd,label,a,span').forEach((e) => { if (vis(e) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible') out.push(`טקסט חתוך: ${e.textContent.trim().slice(0, 30)}`); });
    // כפתור בכרטיס של שורה שמחליקים: בשורה אחת ובתוך הכרטיס
    document.querySelectorAll('[data-swipe] .btn').forEach((bt) => { const cr = bt.closest('.card, .review').getBoundingClientRect(), rr = bt.getBoundingClientRect();
      if (bt.offsetHeight > 56 || rr.right > cr.right + 1 || rr.left < cr.left - 1) out.push(`כפתור שבור/חורג מהכרטיס: ${bt.textContent.trim().slice(0, 30)}`); });
    const imgs = [...document.querySelectorAll('main img')].filter((i) => vis(i) && !i.closest('.hero, .page-hero') && i.offsetWidth > 120);
    // תמונות בתוך שורה שמחליקים נספרות כאחת (רואים אחת בכל רגע)
    const groups = new Set(imgs.map((i) => i.closest('[data-swipe]') || i));
    return { out, total: document.documentElement.scrollHeight, overflow: document.documentElement.scrollWidth - innerWidth, imgs: groups.size,
      heroBottom: document.querySelector('.hero .actions, .page-hero .actions, .page-hero h1')?.getBoundingClientRect().bottom + scrollY };
  }, { MAX_SECTION });
  const screens = r.total / SCREEN;
  if (screens > MAX_SCREENS) r.out.push(`העמוד ארוך: ${screens.toFixed(1)} מסכים`);
  if (r.overflow > 0) r.out.push(`גלילה לצדדים: ${r.overflow}px`);
  if (r.imgs > Math.ceil(screens / 3)) r.out.push(`יותר מדי תמונות בנייד: ${r.imgs} (מעבר להירו) ב-${screens.toFixed(1)} מסכים`);
  problems += r.out.length;
  console.log(`${r.out.length ? '✗' : '✓'} ${path}  ${screens.toFixed(1)} מסכים, ${r.imgs} תמונות משניות, כפתורי ההירו נגמרים ב-${Math.round(r.heroBottom)}px`);
  r.out.forEach((o) => console.log('    ' + o));
  await c.close();
}
await b.close();
console.log(problems ? `\n✗ ${problems} בעיות בנייד` : '\n✓ כל העמודים עומדים בחוקיות של הנייד (WebKit, iPhone 14)');
process.exit(problems ? 1 : 0);
