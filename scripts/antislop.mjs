import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const roots = ['app', 'components', 'lib', 'public'].filter(existsSync);
const exts = new Set(['.css', '.tsx', '.ts', '.js', '.mjs', '.svg', '.json']);
const files = [];
for (const r of roots) (function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (exts.has(extname(p))) files.push(p);
  }
})(r);

const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
const checks = [
  ['gradient', /(linear|radial|conic)-gradient|\bbg-(linear|radial|conic|gradient)\b/i],
  ['box-shadow', /box-shadow\s*:(?!\s*none)[^;}]+/i],
  ['tailwind shadow utility', /className=["'`][^"'`]*\bshadow(?!-none)\b/],
  ['backdrop-filter', /backdrop-filter/i],
  ['non-zero border-radius', /border-radius\s*:(?!\s*0(px)?\s*[;}!])[^;}]+/i],
  ['em dash', /\u2014/],
  // Decorative numbering in visible text: "02 / Prototypes", "/01 Find", "01 Intro", or "{p.index} /" in JSX.
  ['decorative index number (NN /, /NN, 01 Intro)', /["'`>]\s*\/?\d{2}\s*\/\s*\p{L}|["'`>]\s*\/\d{2}\s+\p{L}|["'`>]\s*0\d\s+(Intro|Prototypes|Method|Contact)\b|\}\s*\/\s*<\//u],
  ['mono uppercase label', /text-transform\s*:\s*uppercase/i],
  ['filler slogan', /EARLY BUILDS|One prototype per industry|No enquiry left unanswered|Revenue Engine/i],
  ['emoji', emoji],
  ['href="#"', /href=["']#["']/],
  ['GovTech', /govtech/i],
  ['tailwind rounded utility', /className=["'`][^"'`]*\brounded(?!-none\b)(-|\b)/],
  ['drop-shadow', /drop-shadow/i],
  ['overclaim phrase', /working (demo|prototype|claviq)|opens as a|fully functional|production[- ]ready|proven|guaranteed|exclusively/i],
  ['invented metric (percent or multiplier)', />\s*[^<>{}]*\b\d+(\.\d+)?\s?(%|x)\s*[^<>]*</],
];
const hex = /#([0-9a-f]{6}|[0-9a-f]{3})\b/gi;
function hue(h) {
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d < 0.12) return null;
  let H = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: ((H * 60) + 360) % 360, s: d / max };
}
let bad = 0;
for (const f of files) {
  const t = readFileSync(f, 'utf8');
  for (const [name, re] of checks) if (re.test(t)) { console.error(`FAIL ${name}: ${f}`); bad++; }
  if (f.endsWith('.css') || f.endsWith('.tsx')) {
    for (const m of t.matchAll(hex)) {
      const c = hue(m[1]);
      // lime ~ 75-90deg is allowed; flag emerald/teal (140-190), blue (190-260), purple (260-320)
      if (c && c.h >= 140 && c.h <= 320) { console.error(`FAIL cold hue ${m[0]}: ${f}`); bad++; }
    }
  }
}
if (bad) process.exit(1);
console.log(`antislop ok (${files.length} files)`);
