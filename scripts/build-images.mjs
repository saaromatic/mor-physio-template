// ממיר את תמונות המקור מוויקס (reference/wix-originals, לא ב-git: 30MB) ל-WebP ב-src/assets/images.
// הרצה: npm run images. מקור התמונות: static.wixstatic.com/media/<שם הקובץ עם ~mv2 לפני הסיומת>
import sharp from 'sharp';
import fs from 'node:fs';
const SRC = 'reference/wix-originals/', OUT = 'src/assets/images/';
fs.mkdirSync(OUT, { recursive: true });
// name: [קובץ מקור, רוחב מרבי, חיתוך אופציונלי {left, top, width, height} באחוזים]
const LIST = {
  'hero-workshop': ['786488_e85e78d27b8d449db459bd0cf7a6c957.png', 1800],
  'clinic-treatment': ['e69762_2b0e021b7b984d1282cbf42e3c4242ab.jpg', 1456],
  'clinic-treatment-tall': ['839d13_2bc9aef608294dce825f2127abfb45b8.jpg', 832],
  'clinic-space': ['839d13_3e873f032bfb4ab59678bb7a579b6a97.png', 1800],
  'clinic-class': ['839d13_115f5b4fabab4e2486cbe1218981d929.png', 1600],
  'workshop-group': ['839d13_d71c4f7bd9b842cc9324ded3be1ebac7.jpg', 1800],
  'workshop-pair': ['839d13_2ddff6cd3913454fb270a2d28440d0b0.jpg', 1800],
  'course-taping': ['786488_12fdeb8589564a68a5e5b15a54ecfb0e.jpg', 738, { left: 0, top: 9, width: 100, height: 82 }],
  'course-demo': ['839d13_22da88d8e727430886f235dffcd25712f000.jpg', 608],
  'book-cover': ['e69762_df0757a517e04b9db5861f4d6f6107c9.jpg', 1800],
  'book-tablet': ['839d13_32f056f9b9e640d0a5ade8674ca35f36.png', 1414],
  'book-laptop': ['839d13_0533f133cca44fabb64dfec50e3aba4d.png', 1414],
  'pelvis-model': ['839d13_821cda6782d1474d9827e19ee16d4c81.jpg', 1800],
  'rehab-rings': ['e69762_062fa8551ee64380a98b03b123d75ba7.jpeg', 1600],
  'rehab-bosu': ['e69762_f193d7f162684a7d9ba579395b45145d.jpeg', 1400],
  'rehab-box': ['e69762_f9a70328cf624cf7a2106dc500caed25.jpeg', 1400],
  'logo-physiomove': ['786488_39b2895942f54eac97942a4437e670fd.jpg', 436],
  'logo-mark': ['786488_39b2895942f54eac97942a4437e670fd.jpg', 300, { left: 18, top: 2, width: 64, height: 75 }], // הדמות בלבד, בלי הכיתוב
};
for (const [name, [file, max, crop]] of Object.entries(LIST)) {
  let img = sharp(SRC + file).rotate();
  const m = await img.metadata();
  const [w, h] = m.orientation >= 5 ? [m.height, m.width] : [m.width, m.height];
  if (crop) img = sharp(await img.toBuffer()).extract({ left: Math.round(w * crop.left / 100), top: Math.round(h * crop.top / 100), width: Math.round(w * crop.width / 100), height: Math.round(h * crop.height / 100) });
  const info = await img.resize({ width: max, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${OUT}${name}.webp`);
  console.log(`${name}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)}KB`);
}
