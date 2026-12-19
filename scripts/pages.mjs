// רשימת העמודים לבדיקות ולצילומים: דף הבית, /book וכל קובץ ב-src/content/site. אפשר להעביר נתיבים בשורת הפקודה.
import fs from 'node:fs';
export const BASE = process.env.MOR_BASE || 'http://127.0.0.1:4331';
const all = ['/', '/book', ...fs.readdirSync('src/content/site').filter((f) => f.endsWith('.json')).map((f) => '/' + f.replace('.json', ''))];
const args = process.argv.slice(2).filter((a) => a.startsWith('/'));
export const PAGES = args.length ? args : all;
