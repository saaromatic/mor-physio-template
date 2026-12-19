// כל הבדיקות ברצף: בנייה, שרת תצוגה מקומי, ניגודיות, נגישות (axe), נייד (WebKit), צילומים. הרצה: npm run check
import { spawn, spawnSync } from 'node:child_process';
const run = (cmd, args) => spawnSync(cmd, args, { stdio: 'inherit' }).status === 0;
let ok = run('npx', ['astro', 'build']);
if (!ok) process.exit(1);
const server = spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', '4331'], { stdio: 'ignore' });
try {
  for (let i = 0; i < 40; i++) { try { if ((await fetch('http://127.0.0.1:4331/')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
  for (const s of ['check-contrast', 'check-a11y', 'check-mobile', 'shoot']) { console.log(`\n── ${s} ──`); if (!run('node', [`scripts/${s}.mjs`, ...process.argv.slice(2)])) ok = false; }
} finally { server.kill(); }
console.log(ok ? '\n✓ כל הבדיקות עברו' : '\n✗ יש בדיקות שנכשלו');
process.exit(ok ? 0 : 1);
