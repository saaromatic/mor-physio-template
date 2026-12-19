// ניגודיות של הפלטה: קורא את משתני הצבע מ-src/styles/global.css ובודק כל צירוף טקסט/רקע שבשימוש.
// 4.5:1 לטקסט רגיל (WCAG 2.1 AA). צירוף חדש בעיצוב = להוסיף אותו לרשימה כאן.
import fs from 'node:fs';
const css = fs.readFileSync('src/styles/global.css', 'utf8');
const v = Object.fromEntries([...css.matchAll(/--c-([a-z-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// [טקסט, רקע, מינימום, איפה]
const PAIRS = [
  ['ink', 'cream', 4.5, 'טקסט על שמנת'], ['ink', 'sage', 4.5, 'טקסט על מרווה'], ['ink', 'white', 4.5, 'טקסט בכרטיס'],
  ['muted', 'cream', 4.5, 'טקסט משני על שמנת'], ['muted', 'white', 4.5, 'טקסט משני בכרטיס'],
  ['petrol', 'cream', 4.5, 'קישור / כפתור קו על שמנת'], ['petrol', 'white', 4.5, 'כפתור קו בכרטיס'],
  ['white', 'petrol', 4.5, 'טקסט בכפתור ראשי'], ['white', 'petrol-dark', 4.5, 'כפתור ראשי במעבר עכבר'],
  ['petrol-dark', 'sage', 4.5, 'קישור על מרווה'], ['petrol-dark', 'cream', 4.5, 'קישור בפרטי המכון'],
  ['coral', 'cream', 4.5, 'הדגשה על שמנת'], ['coral', 'white', 4.5, 'הדגשה בכרטיס'],
  ['cream', 'ink', 4.5, 'פוטר'],
  ['coral', 'sage', 3, 'קו קישוט על מרווה (לא טקסט)'], ['petrol', 'sage', 3, 'נקודות / מסגרת על מרווה (לא טקסט)'],
];
let bad = 0;
for (const [fg, bg, min, where] of PAIRS) {
  if (!v[fg] || !v[bg]) { console.log(`✗ חסר משתנה: ${fg} / ${bg}`); bad++; continue; }
  const r = ratio(v[fg], v[bg]); const ok = r >= min; if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} ${r.toFixed(2)}:1 (צריך ${min})  ${v[fg]} על ${v[bg]}  ${where}`);
}
console.log(`  (טורקיז הלוגו ${v.turq} על שמנת: ${ratio(v.turq, v.cream).toFixed(2)}:1, קישוט בלבד)`);
console.log(bad ? `\n✗ ${bad} צירופים לא עוברים` : '\n✓ כל צירופי הצבע עוברים');
process.exit(bad ? 1 : 0);
