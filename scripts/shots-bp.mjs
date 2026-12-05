// Hero at several widths, for checking the key mark against the headline.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from '/projects/sandbox/.scratch/pw/node_modules/playwright/index.mjs';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, s) => {
  let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html';
  try { const d = await readFile(join('dist', u)); s.writeHead(200, { 'content-type': types[extname(u)] || 'application/octet-stream' }); s.end(d); }
  catch { s.writeHead(404); s.end(); }
}).listen(4325);
const out = process.argv[2] || '.scratch';
const b = await chromium.launch();
for (const w of (process.argv[3] || '900,1100,1440,1920').split(',').map(Number)) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto('http://localhost:4325/'); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/bp-${w}.png` });
  console.log(w, await p.evaluate(() => { const h = document.querySelector('h1 .line-in').getBoundingClientRect(), k = document.querySelector('.art')?.getBoundingClientRect(); return { h1Right: Math.round(h.left + document.querySelector('h1 .line-in').scrollWidth), keyLeft: Math.round(k.left), keyBottom: Math.round(k.bottom), sw: document.documentElement.scrollWidth }; }));
  await p.close();
}
await b.close(); srv.close();
