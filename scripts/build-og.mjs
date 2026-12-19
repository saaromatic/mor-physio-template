// תמונות שיתוף (וואטסאפ, פייסבוק, לינקדאין): 1200x630 JPG לכל עמוד, ב-public/og/<שם>.jpg.
// מצלם תבנית HTML עם הפונט של האתר, כדי שהעברית תצא נכון. הרצה: npm run og (אחרי שינוי כותרת / תמונה)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const root = process.cwd();
const site = JSON.parse(fs.readFileSync('src/content/settings/site.json', 'utf8'));
const home = JSON.parse(fs.readFileSync('src/content/pages/home.json', 'utf8'));
const imgPath = (rel) => path.resolve('src/content/site', rel);
const cards = [
  { name: 'home', eyebrow: home.hero.eyebrow, title: home.hero.title, image: path.resolve('src/content/pages', home.hero.image) },
  { name: 'book', eyebrow: 'קביעת תור', title: 'קביעת תור במכון', image: path.resolve('src/assets/images/clinic-treatment.webp') },
  ...fs.readdirSync('src/content/site').filter((f) => f.endsWith('.json')).map((f) => {
    const p = JSON.parse(fs.readFileSync(`src/content/site/${f}`, 'utf8'));
    return { name: f.replace('.json', ''), eyebrow: p.hero.eyebrow || p.crumb, title: p.hero.title, image: p.hero.image ? imgPath(p.hero.image) : null, pos: p.hero.imagePosition };
  }),
];
const font = (f) => `file://${root}/public/fonts/${f}`;
const logo = `data:image/webp;base64,${fs.readFileSync('src/assets/images/logo-mark.webp').toString('base64')}`;
fs.mkdirSync('public/og', { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const c of cards) {
  const img = c.image ? `data:image/jpeg;base64,${(await sharp(c.image).resize(760, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 85 }).toBuffer()).toString('base64')}` : null;
  await p.setContent(`<!doctype html><html lang="he" dir="rtl"><head><style>
    @font-face{font-family:Rubik;font-weight:400 800;src:url(${font('rubik-v31-hebrew.woff2')}) format('woff2')}
    @font-face{font-family:Rubik;font-weight:400 800;src:url(${font('rubik-v31-latin.woff2')}) format('woff2');unicode-range:U+0000-00FF}
    *{box-sizing:border-box;margin:0}
    body{width:1200px;height:630px;display:flex;background:#FAF6EF;color:#1D2B2C;font-family:Rubik,sans-serif}
    .txt{flex:1;display:flex;flex-direction:column;padding:56px 60px 52px;position:relative}
    .brand{display:flex;align-items:center;gap:16px}
    .brand img{width:72px;height:72px;border-radius:10px}
    .name{font-size:38px;font-weight:700;line-height:1.1}
    .sub{font-size:25px;color:#55615F}
    .eb{margin-top:auto;font-size:27px;font-weight:600;color:#B4502F}
    h1{margin-top:14px;font-size:${c.title.length > 34 ? 52 : 62}px;line-height:1.12;font-weight:700;letter-spacing:-.01em;text-wrap:balance}
    .foot{margin-top:28px;padding-top:20px;border-top:3px solid #1A6470;font-size:26px;color:#1D2B2C;display:flex;justify-content:space-between}
    .foot b{color:#1A6470}
    .pic{width:${img ? 440 : 0}px;height:630px;background:#DCE5DC url(${img}) center/cover no-repeat}
  </style></head><body>
    <div class="txt">
      <div class="brand"><img src="${logo}" alt=""><div><div class="name">${site.brandName}</div><div class="sub">${site.tagline}</div></div></div>
      <div class="eb">${c.eyebrow ?? ''}</div>
      <h1>${c.title}</h1>
      <div class="foot"><span>${site.address.street}, ${site.address.city}</span><b dir="ltr">${site.phoneDisplay}</b></div>
    </div>
    ${img ? '<div class="pic"></div>' : ''}
  </body></html>`);
  await p.evaluate(() => document.fonts.ready);
  const buf = await p.screenshot({ type: 'jpeg', quality: 86 });
  fs.writeFileSync(`public/og/${c.name}.jpg`, buf);
  console.log(`public/og/${c.name}.jpg  ${(buf.length / 1024).toFixed(0)}KB`);
}
await b.close();
