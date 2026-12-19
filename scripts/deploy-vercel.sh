#!/bin/zsh
# העלאה ל-Vercel (preview עם noindex). רק אחרי שסער כותב "תעלה", ורק אחרי npm run check.
# בונה, מעתיק את dist לתיקייה זמנית בשם mor-physio (שם הפרויקט ב-Vercel), ומעלה כ-production של הפרויקט.
# דורש התחברות קודמת: npx vercel@68.0.0 login (סער מתחבר בעצמו).
set -e
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/share/node-22/bin:$PATH"
npx astro build
cp vercel.json dist/
TMP="$(mktemp -d)/mor-physio"
mkdir -p "$TMP" && cp -R dist/. "$TMP/"
cd "$TMP" && npx --yes vercel@68.0.0 deploy --prod --yes
