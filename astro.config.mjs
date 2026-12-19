// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // אתר סטטי. הדומיין עוד לא נבחר (docs/questions-for-mor.md); יעודכן כאן וב-src/content/settings/site.json
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  server: { host: '127.0.0.1', port: 4331 },
  devToolbar: { enabled: false },
});
