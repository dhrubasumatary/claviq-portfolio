// Browser verification. Serves dist/ in-process, drives Chromium via Playwright.
// Usage: npm run build && node scripts/verify.mjs   (exit 0 = all checks pass)
import http from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from '/projects/sandbox/.scratch/pw/node_modules/playwright/index.mjs';

const DIST = process.env.DIST || 'dist';
const PORT = 4323;
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer(async (q, s) => {
  let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html';
  try { const d = await readFile(join(DIST, u)); s.writeHead(200, { 'content-type': types[extname(u)] || 'application/octet-stream' }); s.end(d); }
  catch { s.writeHead(404); s.end(); }
}).listen(PORT);
const URL_ = `http://localhost:${PORT}/`;
const out = process.env.OUT || 'docs/screenshots';
await mkdir(out, { recursive: true });

let fail = 0; const lines = [];
const ok = (c, m) => { const l = `${c ? 'ok  ' : 'FAIL'} ${m}`; console.log(l); lines.push(l); if (!c) fail++; };
const b = await chromium.launch();
const report = { widths: {}, reduced: {}, keyboard: [], hover: [], perf: {} };

async function scrollThrough(p) {
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= h; y += 300) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(80); }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
}
async function shotEl(p, sel, path) {
  const el = p.locator(sel).first();
  await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1300);
  await p.addStyleTag({ content: '.progress{visibility:hidden!important}' });
  await el.screenshot({ path });
}

for (const [w, h] of [[1440, 900], [390, 844]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'no-preference' });
  const p = await c.newPage();
  const errs = [], failed = [];
  p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  p.on('pageerror', e => errs.push(String(e)));
  p.on('requestfailed', r => failed.push(r.url()));
  p.on('response', r => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`));
  await p.addInitScript(() => {
    window.__m = { cls: 0, lcp: 0, long: [] };
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) __m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) __m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) __m.long.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
  });
  await p.goto(URL_); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1200);
  // LCP is final at the first user input; read it before the scripted scroll, which is not input.
  const lcp = await p.evaluate(() => __m.lcp);

  // header + hero (viewport shot, then full hero section)
  await p.screenshot({ path: `${out}/${w}-hero.png` });
  await p.screenshot({ path: `${out}/${w}-header-hero-fold.png`, clip: { x: 0, y: 0, width: w, height: h } });
  const cards = await p.locator('.card').count();
  ok(cards === 4, `${w}: four cards`);
  for (let i = 0; i < cards; i++) await shotEl(p, `.card >> nth=${i}`, `${out}/${w}-card-${i + 1}.png`);
  await shotEl(p, '.showcase', `${out}/${w}-showcase.png`);
  await shotEl(p, '.method', `${out}/${w}-method.png`);
  await shotEl(p, '.close', `${out}/${w}-close.png`);
  await shotEl(p, '.foot', `${out}/${w}-footer.png`);
  await scrollThrough(p);
  await p.screenshot({ path: `${out}/${w}-full.png`, fullPage: true });

  const geo = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, h1: document.querySelectorAll('h1').length, hrefHash: document.querySelectorAll('a[href="#"]').length, h1lines: Math.round(document.querySelector('h1').getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector('h1')).lineHeight)) }));
  ok(geo.sw <= geo.iw, `${w}: no horizontal scroll (scrollWidth ${geo.sw} <= ${geo.iw})`);
  ok(geo.h1 === 1, `${w}: one h1`);
  ok(geo.hrefHash === 0, `${w}: no href="#"`);
  ok(errs.length === 0, `${w}: console errors ${errs.length} ${errs.join(' | ')}`);
  ok(failed.length === 0, `${w}: failed requests ${failed.length} ${failed.join(' | ')}`);
  const m = await p.evaluate(() => __m);
  report.perf[w] = m; report.widths[w] = geo;
  ok(m.cls < 0.01, `${w}: CLS ${m.cls.toFixed(4)}`);
  m.lcp = lcp; ok(m.lcp > 0 && m.lcp <= 1700, `${w}: LCP ${Math.round(m.lcp)}ms (local static server, no throttling)`);
  ok(m.long.every(d => d <= 50) , `${w}: long tasks ${JSON.stringify(m.long)}`);

  // keyboard traversal
  await p.evaluate(() => scrollTo(0, 0)); await p.mouse.move(0, 0);
  await p.keyboard.press('Tab');
  const seen = [];
  for (let i = 0; i < 12; i++) {
    const f = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e); return { tag: e.tagName, text: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 40), outline: `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}`, offset: s.outlineOffset }; });
    if (!f || seen.some(x => x.text === f.text && x.tag === f.tag)) break;
    seen.push(f); await p.keyboard.press('Tab');
  }
  report.keyboard.push({ width: w, seen });
  ok(seen.length > 0 && seen.every(f => f.outline.startsWith('2px solid') && f.offset === '3px'), `${w}: tab stops ${seen.length}, all 2px solid, offset 3px: ${seen.map(f => `${f.text}[${f.outline}]`).join('; ')}`);
  if (seen.length) { await p.screenshot({ path: `${out}/${w}-focus.png` }); }
  await c.close();
}

// real pointer hover on each card (desktop, hover-capable)
{
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: false });
  const p = await c.newPage(); await p.goto(URL_); await p.waitForLoadState('networkidle');
  const n = await p.locator('.card').count();
  for (let i = 0; i < n; i++) {
    const card = p.locator('.card').nth(i);
    await card.scrollIntoViewIfNeeded(); await p.mouse.move(2, 2); await p.waitForTimeout(900);
    const before = await card.evaluate(e => getComputedStyle(e).borderTopColor);
    const bb = await card.boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 4 }); await p.waitForTimeout(600);
    const after = await card.evaluate(e => getComputedStyle(e).borderTopColor);
    if (i === 0) await p.screenshot({ path: `${out}/1440-hover-card-1.png` });
    report.hover.push({ card: i + 1, before, after });
    const live = await card.evaluate(e => e.tagName === 'A');
    if (live) {
      const arrow = await card.locator('.arrow').evaluate(e => getComputedStyle(e).transform);
      ok(before !== after && after === 'rgb(92, 102, 75)' && arrow !== 'none', `hover live card ${i + 1}: ${before} -> ${after}, arrow ${arrow}`);
    } else {
      ok(before === after, `hover empty card ${i + 1}: no hover affordance on a non-link (${before} -> ${after})`);
    }
  }
  // header link + close band button hover
  const mail = p.locator('.site-header a').last();
  const hb = await mail.evaluate(e => getComputedStyle(e).color);
  await mail.hover(); await p.waitForTimeout(400);
  const ha = await mail.evaluate(e => getComputedStyle(e).color);
  ok(hb !== ha, `header mail link hover ${hb} -> ${ha}`);
  const btn = p.locator('.close a').first(); await btn.scrollIntoViewIfNeeded(); await p.mouse.move(2, 2); await p.waitForTimeout(500);
  const bg0 = await btn.evaluate(e => getComputedStyle(e).backgroundColor); await btn.hover(); await p.waitForTimeout(500);
  const bg1 = await btn.evaluate(e => getComputedStyle(e).backgroundColor);
  ok(bg0 !== bg1 && bg1 === 'rgb(44, 50, 36)', `close button hover ${bg0} -> ${bg1}`);
  await c.close();
}

// reduced motion pass
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const p = await c.newPage(); await p.goto(URL_); await p.waitForLoadState('networkidle'); await p.waitForTimeout(300);
  const s = await p.evaluate(() => ({
    hidden: [...document.querySelectorAll('main *')].filter(e => +getComputedStyle(e).opacity === 0).length,
    anims: document.getAnimations().filter(a => a.playState === 'running' && a.transitionProperty === undefined).length,
    progress: getComputedStyle(document.querySelector('.progress')).display,
  }));
  report.reduced[w] = s;
  ok(s.hidden === 0 && s.anims === 0 && s.progress === 'none', `reduced ${w}: hidden ${s.hidden}, running animations ${s.anims}, progress ${s.progress}`);
  await p.screenshot({ path: `${out}/${w}-reduced-motion-full.png`, fullPage: true });
  await c.close();
}

await b.close(); srv.close();
await writeFile('docs/screenshots/verify-report.json', JSON.stringify(report, null, 2));
console.log(fail ? `\n${fail} FAILED` : '\nall checks passed');
process.exit(fail ? 1 : 0);
