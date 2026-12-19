// צילומי מסך: נייד (WebKit, 390px, iPhone 14) ומחשב (1280px). נשמרים ב-reports/screens.
import { webkit, chromium, devices } from 'playwright';
import fs from 'node:fs';
import { BASE, PAGES } from './pages.mjs';
fs.mkdirSync('reports/screens', { recursive: true });
const scrollAll = (p) => p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
for (const [name, engine, opts] of [['mobile', webkit, devices['iPhone 14']], ['desktop', chromium, { viewport: { width: 1280, height: 900 } }]]) {
  const b = await engine.launch(); const c = await b.newContext(opts);
  for (const path of PAGES) {
    const p = await c.newPage(); await p.goto(BASE + encodeURI(path), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    await scrollAll(p); await p.waitForTimeout(400);
    const slug = path === '/' ? 'home' : path.replace(/^\//, '').replace(/\//g, '-');
    await p.screenshot({ path: `reports/screens/${slug}-${name}-fold.png` });
    await p.screenshot({ path: `reports/screens/${slug}-${name}.png`, fullPage: true });
    console.log(`reports/screens/${slug}-${name}.png`);
    await p.close();
  }
  await b.close();
}
