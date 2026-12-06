// Runs Lighthouse (mobile and desktop) against `next start`. Usage: npm run build && node scripts/lighthouse.mjs
// Writes docs/lighthouse-{mobile,desktop}.json summaries. chrome-launcher cannot start Chrome in this sandbox,
// so Playwright launches Chromium with a debugging port and Lighthouse attaches with --port.
import { spawn } from 'node:child_process';
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { homedir } from 'node:os';

const PW = process.env.VERIFY_PW; // path to playwright/index.mjs, same as the other scripts
if (!PW) throw new Error('Set VERIFY_PW to the path of playwright/index.mjs');
const PWDIR = resolve(dirname(PW), '../..'); // the install dir that also holds node_modules/.bin/lighthouse
const { chromium } = await import(PW);
const PORT = '3100';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const server = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', PORT], { env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }, stdio: 'inherit' });
process.on('exit', () => server.kill()); // free the port even if a later step throws
let ready = false;
for (let i = 0; i < 60 && !ready; i++) { try { ready = (await fetch(`http://localhost:${PORT}`)).ok; } catch {} if (!ready) await sleep(500); }
if (!ready) throw new Error(`next start did not become reachable on :${PORT} within 30 s`);

const base = join(homedir(), '.cache/ms-playwright');
const dir = (await readdir(base)).find((d) => /^chromium-\d+$/.test(d));
const chrome = join(base, dir, 'chrome-linux64/chrome');
const lh = join(PWDIR, 'node_modules/.bin/lighthouse');
await mkdir('.scratch/tmp', { recursive: true });
const browser = await chromium.launch({ args: ['--remote-debugging-port=9333'] });

// LH_THROTTLING=devtools applies the mobile network and CPU throttle for real instead of Lighthouse's simulation (Lantern).
const THROTTLE = process.env.LH_THROTTLING === 'devtools' ? 'devtools' : 'simulate';
const SUFFIX = THROTTLE === 'devtools' ? '-devtools' : '';

const run = (preset) => new Promise((res) => {
  const out = `.scratch/lh-${preset}${SUFFIX}.json`;
  const args = [`http://localhost:${PORT}/`, '--output=json', `--output-path=${out}`, '--quiet',
    '--only-categories=performance,accessibility,best-practices,seo', '--port=9333', `--throttling-method=${THROTTLE}`];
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
    preset, throttling: THROTTLE, fetchTime: r.fetchTime, lighthouseVersion: r.lighthouseVersion,
    scores: Object.fromEntries(Object.entries(r.categories).map(([k, v]) => [k, Math.round(v.score * 100)])),
    metrics: Object.fromEntries(['first-contentful-paint', 'largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'speed-index'].map((k) => [k, r.audits[k].displayValue])),
    numeric: { lcpMs: Math.round(r.audits['largest-contentful-paint'].numericValue), observedLcpMs: r.audits.metrics.details.items[0].observedLargestContentfulPaint, cls: r.audits['cumulative-layout-shift'].numericValue },
    failedAudits: Object.values(r.audits).filter((a) => a.score !== null && a.score < 0.9 && !['informative', 'manual', 'notApplicable'].includes(a.scoreDisplayMode)).map((a) => `${a.id}: ${a.title}`),
  };
  console.log(JSON.stringify(sum, null, 2));
  await writeFile(`docs/lighthouse-${preset}${SUFFIX}.json`, JSON.stringify(sum, null, 2) + '\n');
}
await browser.close();
server.kill();
process.exit(fail ? 1 : 0);
