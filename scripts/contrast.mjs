// A12: WCAG contrast for the token pairs used as text. Reads the :root tokens from app/globals.css.
import { readFileSync, writeFileSync } from 'node:fs';

const css = readFileSync('app/globals.css', 'utf8');
const tok = (n) => new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`, 'i').exec(css)?.[1];
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [text token, background token, where it is used]
const pairs = [
  ['paper', 'ink', 'headings and body on dark'],
  ['body-dark', 'ink', 'body copy on dark'],
  ['muted', 'ink', 'secondary text on dark'],
  ['link', 'ink', 'text links on dark'],
  ['lime', 'ink', 'accents, focus ring, mono labels on dark'],
  ['body-dark', 'surface', 'body copy on cards'],
  ['muted', 'surface', 'secondary text on cards'],
  ['paper', 'surface', 'card titles'],
  ['lime', 'surface', 'accents on cards'],
  ['ink', 'paper', 'headings and body on paper'],
  ['mono-paper', 'paper', 'mono labels on paper'],
  ['ink', 'lime', 'close band text and primary button label'],
];
const out = pairs.map(([f, b, use]) => {
  const r = ratio(tok(f), tok(b));
  return { text: `${f} ${tok(f)}`, on: `${b} ${tok(b)}`, ratio: +r.toFixed(2), pass: r >= 4.5, use };
});
for (const o of out) console.log(`${o.pass ? 'PASS' : 'FAIL'} ${o.ratio.toFixed(2)}:1 ${o.text} on ${o.on} (${o.use})`);
writeFileSync('docs/contrast-results.json', JSON.stringify(out, null, 2) + '\n');
process.exit(out.every((o) => o.pass) ? 0 : 1);
