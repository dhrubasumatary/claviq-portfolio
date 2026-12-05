import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from '/projects/sandbox/.scratch/pw/node_modules/playwright/index.mjs';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, s) => {
  let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html';
  try { const d = await readFile(join('dist', u)); s.writeHead(200, { 'content-type': types[extname(u)] || 'application/octet-stream' }); s.end(d); }
  catch { s.writeHead(404); s.end(); }
}).listen(4321);
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:4321/'); await p.waitForLoadState('networkidle');
  const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, h1: document.querySelectorAll('h1').length }));
  console.log(w, JSON.stringify(r), errs);
  await p.screenshot({ path: `.scratch-shot-${w}.png`, fullPage: true });
  const c = await p.locator(".grid").boundingBox(); await p.screenshot({ path: `.scratch-grid-${w}.png`, fullPage: true, clip: { x: 0, y: c.y, width: w, height: Math.min(c.height, 1700) } });
}
await b.close(); srv.close();
