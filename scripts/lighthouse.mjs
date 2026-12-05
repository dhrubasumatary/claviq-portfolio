// Serves dist/ in-process and runs Lighthouse (mobile and desktop) against it with Playwright's Chromium.
// Usage: npm run build && node scripts/lighthouse.mjs   Writes docs/lighthouse-{mobile,desktop}.json summaries.
import http from 'node:http';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { homedir } from 'node:os';
import { spawn } from 'node:child_process';
import { chromium } from '/projects/sandbox/.scratch/pw/node_modules/playwright/index.mjs';

const PW = '/projects/sandbox/.scratch/pw';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer(async (q, s) => {
  let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html';
  try { const d = await readFile(join('dist', u)); s.writeHead(200, { 'content-type': types[extname(u)] || 'application/octet-stream', 'cache-control': 'public, max-age=31536000' }); s.end(d); }
  catch { s.writeHead(404); s.end(); }
}).listen(4330);

const base = join(homedir(), '.cache/ms-playwright');
const dir = (await readdir(base)).find((d) => /^chromium-\d+$/.test(d));
const chrome = join(base, dir, 'chrome-linux64/chrome');
const lh = join(PW, 'node_modules/.bin/lighthouse');

// chrome-launcher cannot start Chrome in this sandbox, so Playwright launches it with a debugging port
// and Lighthouse attaches with --port.
const browser = await chromium.launch({ args: ['--remote-debugging-port=9333'] });
const run = (preset) => new Promise((res) => {
  const out = `.scratch/lh-${preset}.json`;
  const args = ['http://localhost:4330/', '--output=json', `--output-path=${out}`, '--quiet',
    '--only-categories=performance,accessibility,best-practices,seo',
    '--port=9333'];
  if (preset === 'desktop') args.push('--preset=desktop');
  const p = spawn(lh, args, { env: { ...process.env, CHROME_PATH: chrome, TMPDIR: process.cwd() + '/.scratch/tmp' }, stdio: 'inherit' });
  p.on('close', (code) => res({ code, out }));
});

let fail = 0;
for (const preset of ['mobile', 'desktop']) {
  const { code, out } = await run(preset);
  if (code) { console.log(preset, 'lighthouse exit', code); fail++; continue; }
  const r = JSON.parse(await readFile(out, 'utf8'));
  const sum = {
    preset, fetchTime: r.fetchTime, lighthouseVersion: r.lighthouseVersion,
    scores: Object.fromEntries(Object.entries(r.categories).map(([k, v]) => [k, Math.round(v.score * 100)])),
    metrics: Object.fromEntries(['first-contentful-paint', 'largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'speed-index']
      .map((k) => [k, r.audits[k].displayValue])),
    failedAudits: Object.values(r.audits).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'manual' && a.scoreDisplayMode !== 'notApplicable').map((a) => `${a.id}: ${a.title}`),
  };
  console.log(JSON.stringify(sum, null, 2));
  await writeFile(`docs/lighthouse-${preset}.json`, JSON.stringify(sum, null, 2) + '\n');
}
await browser.close(); srv.close();
process.exit(fail ? 1 : 0);
