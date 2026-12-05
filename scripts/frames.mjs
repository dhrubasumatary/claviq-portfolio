// Frame-by-frame capture of the load choreography and a card reveal, for reviewing motion.
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from '/projects/sandbox/.scratch/pw/node_modules/playwright/index.mjs';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, s) => {
  let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html';
  try { const d = await readFile(join('dist', u)); s.writeHead(200, { 'content-type': types[extname(u)] || 'application/octet-stream' }); s.end(d); }
  catch { s.writeHead(404); s.end(); }
}).listen(4324);
const out = process.argv[2] || '.scratch-frames'; await mkdir(out, { recursive: true });
const w = +(process.argv[3] || 1440), h = w > 500 ? 900 : 844;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: w, height: h } });
p.goto('http://localhost:4324/');
await p.waitForSelector('h1');
const t0 = Date.now();
for (let i = 0; i < 10; i++) { await p.screenshot({ path: `${out}/load-${i}.png` }); console.log('load', i, Date.now() - t0, await p.evaluate(() => [Math.round(performance.now()), getComputedStyle(document.querySelector('.dither-load')).visibility, [...document.querySelectorAll('.dither-load .lv')].filter(e => getComputedStyle(e).opacity === '1').length, document.getAnimations().length])); await p.waitForTimeout(90); }
const top = await p.evaluate(() => document.querySelector('.card').getBoundingClientRect().top + scrollY);
for (let i = 0; i < 8; i++) { await p.evaluate(y => scrollTo(0, y), top - h + 60 + i * 70); await p.waitForTimeout(120); await p.screenshot({ path: `${out}/card-${i}.png` }); }
const ft = await p.evaluate(() => document.documentElement.scrollHeight);
for (let i = 0; i < 6; i++) { await p.evaluate(y => scrollTo(0, y), ft - h - 500 + i * 100); await p.waitForTimeout(120); await p.screenshot({ path: `${out}/foot-${i}.png` }); }
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
await p.locator('.index a').nth(2).click({ noWaitAfter: true });
for (let i = 0; i < 8; i++) { await p.screenshot({ path: `${out}/jump-${i}.png` }); await p.waitForTimeout(80); }
console.log('hash', await p.evaluate(() => [location.hash, document.activeElement.id, Math.round(scrollY)]));
await b.close(); srv.close();
