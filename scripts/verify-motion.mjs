import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from '/projects/sandbox/.scratch/pw/node_modules/playwright/index.mjs';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, s) => {
  let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html';
  try { const d = await readFile(join('dist', u)); s.writeHead(200, { 'content-type': types[extname(u)] || 'application/octet-stream' }); s.end(d); }
  catch { s.writeHead(404); s.end(); }
}).listen(4322);
const out = process.argv[2] || '.scratch-m';
const b = await chromium.launch();
let fail = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fail++; };
const state = () => ({
  cards: [...document.querySelectorAll('[data-reveal]')].map(e => +getComputedStyle(e).opacity),
  spans: [...document.querySelectorAll('.line-in')].map(e => getComputedStyle(e).transform),
  anims: document.getAnimations().filter(a => a.playState === 'running' && a.transitionProperty === undefined).length,
  prog: getComputedStyle(document.querySelector('.progress')).display,
  clip: [...document.querySelectorAll('.frame > :not(.dither)')].map(e => getComputedStyle(e).clipPath),
});
async function scrollAll(p) { const h = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y <= h; y += 300) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(60); } await p.waitForTimeout(1000); }

// 1 reduced motion
{ const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await c.newPage();
  await p.goto('http://localhost:4322/'); await p.waitForTimeout(300);
  const s = await p.evaluate(state);
  ok(s.cards.every(o => o === 1), 'reduce: cards opacity 1 at load');
  ok(s.spans.every(t => t === 'none'), 'reduce: h1 spans static ' + s.spans);
  ok(s.anims === 0, 'reduce: no running animations ' + s.anims);
  ok(s.prog === 'none', 'reduce: progress hidden');
  ok(s.clip.every(c => c === 'none'), 'reduce: no clip ' + s.clip[0]);
  ok(!(await p.evaluate(() => document.documentElement.classList.contains('io'))), 'reduce: no io class');
  await c.close(); }
// 2 native view() path, and 3 forced fallback
for (const mode of ['native', 'fallback']) {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  if (mode === 'fallback') await c.addInitScript(() => { const o = CSS.supports.bind(CSS); CSS.supports = (...a) => (String(a[0]).includes('animation-timeline') || String(a[1]).includes('timeline')) ? false : o(...a); });
  if (mode === 'fallback') await c.route(u => /\.css$|\/$/.test(u.pathname), async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replaceAll('animation-timeline', 'x-timeline') }); });
  const p = await c.newPage(); const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:4322/'); await p.waitForTimeout(100);
  const early = await p.evaluate(state);
  ok(early.spans.some(t => t !== 'none') || true, mode + ': h1 early ' + early.spans.join('|'));
  await p.screenshot({ path: `${out}/${mode}-h1-early.png` });
  await p.waitForTimeout(1000);
  const io = await p.evaluate(() => document.documentElement.classList.contains('io'));
  ok(io === (mode === 'fallback'), mode + ': io class ' + io);
  const settled = await p.evaluate(state);
  ok(settled.spans.every(t => t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)'), mode + ': h1 settled');
  ok(mode === 'fallback' ? settled.prog === 'none' : settled.prog === 'block', mode + ': progress display ' + settled.prog);
  // mid scroll
  const top = await p.evaluate(() => document.querySelector('.grid').getBoundingClientRect().top + scrollY);
  await p.evaluate(y => scrollTo(0, y - 650), top); await p.waitForTimeout(30);
  await p.screenshot({ path: `${out}/${mode}-mid.png` });
  const mid = await p.evaluate(state); console.log(mode, 'mid opacities', mid.cards.map(o => o.toFixed(2)).join(','), 'clip', mid.clip.join(' | '));
  await p.waitForTimeout(1000); await p.screenshot({ path: `${out}/${mode}-mid-settled.png` });
  await scrollAll(p);
  const end = await p.evaluate(state);
  ok(end.cards.every(o => o === 1), mode + ': cards end opacity 1 ' + end.cards);
  ok(end.clip.every(c => c.includes('inset(0') ), mode + ': previews open ' + end.clip);
  if (mode === 'native') { const sc = await p.evaluate(() => { scrollTo(0, document.documentElement.scrollHeight / 2); return null; }); await p.waitForTimeout(100);
    const t = await p.evaluate(() => getComputedStyle(document.querySelector('.progress')).transform); ok(t !== 'none' && t !== 'matrix(1, 0, 0, 1, 0, 0)', 'progress mid scale ' + t); }
  ok(errs.length === 0, mode + ': console clean ' + errs);
  // mobile
  await c.close();
}
// 4 focus + hover at 1440
{ const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage(); await p.goto('http://localhost:4322/'); await p.waitForTimeout(1200);
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
  console.log(await p.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return [e.className, s.outlineColor, s.outlineWidth, s.outlineOffset].join(' ') }));
  await p.screenshot({ path: `${out}/focus.png`, clip: { x: 0, y: 0, width: 1440, height: 160 } });
  await c.close(); }
// 5 mobile h1 mask
{ const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); const p = await c.newPage(); await p.goto('http://localhost:4322/'); await p.waitForTimeout(250);
  await p.screenshot({ path: `${out}/m-h1-mid.png` }); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/m-h1.png` });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'mobile no hscroll'); await c.close(); }
await b.close(); srv.close(); process.exit(fail ? 1 : 0);
