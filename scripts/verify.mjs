// Real-browser verification of PLAN.md section 12 (A2 to A13, A17, A18, A20, A21).
// Usage: npm run build && node scripts/verify.mjs
// Starts `next start` on port 3100 itself, runs Playwright Chromium, writes .verify/verify-results.json
// and .verify/screenshots/. Playwright is resolved from VERIFY_PW.
import { spawn } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const PW = process.env.VERIFY_PW;
if (!PW) throw new Error('Set VERIFY_PW to the path of playwright/index.mjs');
const { chromium } = await import(PW);
const PORT = process.env.VERIFY_PORT || '3100';
const BASE = `http://localhost:${PORT}`;
const SHOTS = '.verify/screenshots';
const results = [];
const rec = (id, pass, detail) => {
  results.push({ id, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${id} ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await mkdir(SHOTS, { recursive: true });
const server = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', PORT], {
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  stdio: 'ignore',
});
// Any exception below still ends the process, so this frees the port for the next run.
process.on('exit', () => server.kill());
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(BASE)).ok) break; } catch {}
  await sleep(500);
}

const browser = await chromium.launch();
const VP = {
  1920: { width: 1920, height: 1080 },
  1440: { width: 1440, height: 900 },
  1280: { width: 1280, height: 800 },
  1024: { width: 1024, height: 1366 },
  980: { width: 980, height: 2100 },
  390: { width: 390, height: 844 },
  360: { width: 360, height: 780 },
};

async function open(w, opts = {}, url = '/') {
  const ctx = await browser.newContext({ viewport: VP[w], ...opts });
  const page = await ctx.newPage();
  const problems = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`requestfailed: ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/nope')) problems.push(`http ${r.status()}: ${r.url()}`); });
  await page.goto(BASE + url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  return { ctx, page, problems };
}

// Installs probes in the page: click time, first non-transparent canvas frame, hide time, overflow lock, scroll.
const PROBE = () => {
  const root = document.documentElement;
  const canvas = document.querySelector('canvas');
  const p = (window.__probe = { t0: 0, first: null, hidden: null, locked: false, ys: [], maxCanvasShown: false });
  addEventListener('click', () => { p.t0 = performance.now(); p.first = null; p.hidden = null; p.ys = []; }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Enter') p.t0 = performance.now(); }, true);
  const ctx = canvas?.getContext('2d');
  const tick = () => {
    const t = performance.now();
    if (p.t0) {
      const shown = canvas && getComputedStyle(canvas).display !== 'none';
      if (shown) p.maxCanvasShown = true;
      if (shown && p.first === null && ctx && canvas.width) {
        const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        for (let i = 3; i < d.length; i += 4) if (d[i]) { p.first = t - p.t0; break; }
      }
      if (p.first !== null && !root.dataset.transition && p.hidden === null) p.hidden = t - p.t0;
      if (getComputedStyle(root).overflow === 'hidden' || getComputedStyle(document.body).overflow === 'hidden') p.locked = true;
      p.ys.push([Math.round(t - p.t0), Math.round(scrollY)]);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// ---------------- A2, A3: console, requests, horizontal scroll, 404 ----------------
for (const w of [1440, 390]) {
  const { ctx, page, problems } = await open(w);
  const h1s = await page.locator('h1').count();
  const badHref = await page.locator('a[href="#"]').count();
  rec(`A2 console and requests at ${w}`, problems.length === 0, problems.length ? problems : '0 console errors, 0 failed requests, 0 http>=400');
  rec(`A18 one h1 and no href="#" at ${w}`, h1s === 1 && badHref === 0, { h1s, badHref });
  await ctx.close();
}
{
  const { ctx, page } = await open(1440, {}, '/');
  const probs = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) probs.push(m.text()); });
  const r = await page.goto(BASE + '/nope');
  await page.waitForTimeout(800);
  rec('A2 404 page renders and has no errors besides the 404 resource', r.status() === 404 && probs.length === 0, { status: r.status(), probs });
  await ctx.close();
}
for (const w of [1440, 390, 320]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(BASE);
  await page.waitForTimeout(1500);
  const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
  rec(`A3 no horizontal scroll at ${w}`, m.sw <= m.iw, m);
  await ctx.close();
}

// ---------------- A13: H1 in server HTML, never below opacity 1, settled by 1000 ms ----------------
{
  const html = await (await fetch(BASE)).text();
  // The H1's accessible text (its sr-only span) must be in server HTML. Read the copy from Hero.tsx so a copy edit does not break the gate.
  const heroText = (await readFile('components/Hero.tsx', 'utf8')).match(/SplitWords text=\{"([^"]+)"/)?.[1]?.replace(/\\n/g, ' ');
  const inHtml = !!heroText && new RegExp(`<h1[^>]*><span class="sr-only">${heroText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</span>`).test(html);
  const ctx = await browser.newContext({ viewport: VP[1440] });
  await ctx.addInitScript(() => {
    window.__h1 = { minOpacity: 1, settledAt: null };
    const start = performance.now();
    const tick = () => {
      const h = document.querySelector('h1');
      if (h) {
        for (const el of [h, ...h.querySelectorAll('*')]) {
          const o = parseFloat(getComputedStyle(el).opacity);
          if (o < window.__h1.minOpacity) window.__h1.minOpacity = o;
        }
        const moving = [h, ...h.querySelectorAll('*')].some((el) => el.getAnimations().some((a) => a.playState === 'running'));
        if (!moving && window.__h1.settledAt === null) window.__h1.settledAt = performance.now() - start;
      }
      if (performance.now() - start < 2500) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const page = await ctx.newPage();
  await page.goto(BASE);
  await page.waitForTimeout(2800);
  const h = await page.evaluate(() => window.__h1);
  rec('A13 H1 in server HTML, opacity never below 1, settled by 1000 ms', inHtml && h.minOpacity >= 1 && h.settledAt !== null && h.settledAt <= 1000, { inHtml, ...h });
  await ctx.close();
}

// ---------------- A4 to A8, A10: transition timing and behaviour ----------------
for (const w of [1440, 390]) {
  // A4 + A5
  let { ctx, page } = await open(w);
  await page.evaluate(PROBE);
  await page.locator('.hero-cta').click();
  await page.waitForTimeout(1500);
  let p = await page.evaluate(() => window.__probe);
  const y = await page.evaluate(() => scrollY);
  rec(`A4 first transition paint within 100 ms at ${w}`, p.first !== null && p.first <= 100, `first non-transparent canvas frame ${p.first && p.first.toFixed(0)} ms after click`);
  const limit = w === 1440 ? 800 : 650;
  rec(`A5 transition total <= ${limit} ms at ${w}`, p.hidden !== null && p.hidden <= limit, `click to canvas hidden ${p.hidden && p.hidden.toFixed(0)} ms`);
  rec(`A6 html never overflow:hidden at ${w}`, !p.locked, p.locked ? 'overflow hidden seen' : 'never seen');
  // A7
  const a7 = await page.evaluate(() => {
    const el = document.querySelector('#prototypes');
    const top = el.getBoundingClientRect().top;
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    return { top: Math.round(top), margin, focus: document.activeElement?.id, ok: Math.abs(top - margin) <= 8 };
  });
  rec(`A7 destination reached with focus on heading at ${w}`, a7.ok && a7.focus === 'prototypes-title', { ...a7, scrollY: y });
  await ctx.close();

  // A6 wheel at 150 ms
  ({ ctx, page } = await open(w));
  await page.evaluate(PROBE);
  await page.locator('.hero-cta').click();
  await page.waitForTimeout(150);
  await page.mouse.move(w / 2, 400);
  await page.evaluate(() => { window.__y0 = scrollY; });
  await page.evaluate(() => { window.__w = performance.now(); });
  await page.mouse.wheel(0, 200);
  const resp = await page.evaluate(() => new Promise((res) => {
    const t = performance.now();
    const tick = () => {
      const done = scrollY !== window.__y0 || !document.documentElement.dataset.transition;
      if (done) res(performance.now() - window.__w);
      else if (performance.now() - t > 1000) res(null);
      else requestAnimationFrame(tick);
    };
    tick();
  }));
  rec(`A6 wheel at 150 ms changes scroll or skips within 100 ms at ${w}`, resp !== null && resp <= 100, `response ${resp && resp.toFixed(0)} ms after wheel dispatch (includes Playwright round trip)`);
  await ctx.close();

  // A8 second click does not queue
  ({ ctx, page } = await open(w));
  await page.evaluate(PROBE);
  await page.evaluate(() => { window.__t = performance.now(); });
  await page.locator('.hero-cta').click();
  await page.waitForTimeout(80);
  await page.locator('.hero-cta').click({ force: true, noWaitAfter: true });
  await page.waitForFunction(() => document.documentElement.dataset.transitions && !document.documentElement.dataset.transition, null, { timeout: 3000 });
  const a8 = await page.evaluate(() => ({ count: document.documentElement.dataset.transitions, total: performance.now() - window.__t }));
  await page.waitForTimeout(1200);
  const a8b = await page.evaluate(() => document.documentElement.dataset.transitions);
  rec(`A8 second click does not queue at ${w}`, a8.count === '1' && a8b === '1' && a8.total <= 800, { completed: a8b, totalMsFromFirstClick: Math.round(a8.total), note: 'total includes the 80 ms click gap and Playwright round trips' });
  await ctx.close();

  // A10 keyboard
  ({ ctx, page } = await open(w));
  await page.evaluate(PROBE);
  await page.focus('.hero-cta');
  await page.evaluate(() => { window.__k = performance.now(); });
  await page.keyboard.press('Enter');
  const a10 = await page.evaluate(() => new Promise((res) => {
    const t = performance.now();
    const tick = () => {
      if (document.activeElement?.id === 'prototypes-title') res({ ms: performance.now() - window.__k, shown: window.__probe.maxCanvasShown });
      else if (performance.now() - t > 1500) res({ ms: null, shown: window.__probe.maxCanvasShown });
      else requestAnimationFrame(tick);
    };
    tick();
  }));
  rec(`A10 keyboard Enter lands with focus in <= 200 ms, no canvas at ${w}`, a10.ms !== null && a10.ms <= 200 && !a10.shown, a10);
  await ctx.close();

  // A11 reduced motion
  ({ ctx, page } = await open(w, { reducedMotion: 'reduce' }));
  await page.evaluate(PROBE);
  await page.locator('.hero-cta').click();
  await page.waitForTimeout(700);
  const a11 = await page.evaluate(() => {
    const hidden = [...document.querySelectorAll('main *, footer *')].filter((el) => {
      if (!el.textContent.trim() || el.closest('.sr-only') || el.classList.contains('sr-only') || el.closest('.flip-b, .cs:not(.cs-on)')) return false; // .flip-b is the hover-only state of a chip; .cs states are the stacked inactive states of a chip
      let n = el;
      while (n && n !== document.body) { if (parseFloat(getComputedStyle(n).opacity) === 0) return true; n = n.parentElement; }
      return false;
    }).length;
    return {
      canvasEver: window.__probe.maxCanvasShown,
      anims: document.getAnimations().length,
      hidden,
      y: Math.round(scrollY),
      focus: document.activeElement?.id,
      top: Math.round(document.querySelector('#prototypes').getBoundingClientRect().top),
    };
  });
  rec(`A11 reduced motion at ${w}`, !a11.canvasEver && a11.anims === 0 && a11.hidden === 0 && a11.focus === 'prototypes-title' && Math.abs(a11.top - 0) < 200, a11);
  if (w === 1440 || w === 390) {
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${SHOTS}/${w}-reduced-motion-full.jpg`, fullPage: true, type: 'jpeg', quality: 70 });
  }
  // Opening and tilt under reduced motion: no veil canvas, data-intro never run, tilt does not move the key.
  if (w === 1440) {
    await page.mouse.move(300, 200);
    await page.mouse.move(1300, 700, { steps: 5 });
    await page.waitForTimeout(600);
    const rm = await page.evaluate(() => ({
      intro: document.documentElement.getAttribute('data-intro'),
      veil: document.querySelectorAll('.hero-veil').length,
      tilt: getComputedStyle(document.querySelector('.hero-mark-tilt')).transform,
    }));
    rec('A11b reduced motion: no opening veil, no intro state, key does not tilt', rm.intro !== 'run' && rm.veil === 0 && (rm.tilt === 'none' || rm.tilt === 'matrix(1, 0, 0, 1, 0, 0)'), rm);
  }
  await ctx.close();

  // Opening veil and pointer tilt with motion on.
  if (w === 1440) {
    ctx = await browser.newContext({ viewport: VP[w] });
    page = await ctx.newPage();
    await page.addInitScript(() => {
      window.__veil = { seen: false, run: false, inStage: false };
      new MutationObserver(() => {
        const v = document.querySelector('.hero-veil');
        if (v) { window.__veil.seen = true; window.__veil.inStage = !!v.closest('.key-stage'); }
        if (document.documentElement.getAttribute('data-intro') === 'run') window.__veil.run = true;
      }).observe(document, { subtree: true, childList: true, attributes: true });
    });
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await page.waitForTimeout(2600);
    const op = await page.evaluate(() => ({ ...window.__veil, intro: document.documentElement.getAttribute('data-intro'), left: document.querySelectorAll('.hero-veil').length }));
    rec('A23 opening veil appears inside the key stage, runs, and is removed', op.seen && op.run && op.inStage && op.intro === 'done' && op.left === 0, op);
    const read = () => page.evaluate(() => getComputedStyle(document.querySelector('.hero-mark-tilt')).transform);
    await page.mouse.move(100, 300);
    await page.mouse.move(1300, 600, { steps: 8 });
    await page.waitForTimeout(700);
    const on = await read();
    await page.mouse.move(100, 300, { steps: 8 });
    await page.waitForTimeout(700);
    const back = await read();
    const sign = (m) => Math.sign(parseFloat(m.slice(m.indexOf('(') + 1).split(',')[1]));
    rec('A24 pointer tilt follows the pointer (rotation flips between right and left)', on !== 'none' && sign(on) !== 0 && sign(on) === -sign(back), { on, back });
    await ctx.close();
  }
}

// ---------------- A9: dither paint cost under 4x CPU throttle ----------------
{
  const ctx = await browser.newContext({ viewport: VP[1440] });
  // Wrap rAF so each callback's start time is known; putImageData records time since its callback began.
  await ctx.addInitScript(() => {
    window.__paint = [];
    let cur = 0;
    let inRaf = false;
    window.__lastY = scrollY;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((t) => { cur = performance.now(); inRaf = true; try { cb(t); } finally { inRaf = false; } });
    const orig = CanvasRenderingContext2D.prototype.putImageData;
    CanvasRenderingContext2D.prototype.putImageData = function (...a) {
      const r = orig.apply(this, a);
      if (inRaf) {
        // The swap frame also runs scroll, history and focus work in the same tick; tag it so it can be reported apart.
        const swap = scrollY !== window.__lastY;
        window.__lastY = scrollY;
        window.__paint.push([performance.now() - cur, swap]);
      }
      return r;
    };
  });
  const page = await ctx.newPage();
  await page.goto(BASE);
  await page.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(page);
  // Warm the engine (loads the dither chunk) before throttling so import cost is not counted.
  await page.hover('.hero-cta');
  await page.waitForTimeout(600);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.evaluate(() => { window.__paint.length = 0; });
  await page.locator('.hero-cta').click();
  await page.waitForTimeout(1600);
  const s = await page.evaluate(() => window.__paint.slice());
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const swapFrames = s.filter((x) => x[1]).map((x) => +x[0].toFixed(2));
  const paintOnly = s.filter((x) => !x[1]).map((x) => x[0]);
  const n = Math.min(paintOnly.length, 40);
  const a = paintOnly.slice(0, n);
  const mean = a.reduce((x, y) => x + y, 0) / (n || 1);
  const max = Math.max(...a, 0);
  rec('A9 dither paint cost at 4x CPU throttle (1440x900)', n >= 20 && mean <= 2 && max <= 6,
    { frames: paintOnly.length, mean_ms: +mean.toFixed(2), max_ms: +max.toFixed(2), max_at_frame: a.indexOf(max), median_ms: +([...a].sort((x, y) => x - y)[n >> 1] ?? 0).toFixed(2), over_6ms: a.filter((v) => v > 6).length, swap_frame_ms: swapFrames, note: 'measured from rAF callback start to end of putImageData (includes GSAP tick overhead); the frame that also scrolls the page is reported separately; headless software rendering' });
  await ctx.close();
}

// ---------------- A12/A17/A20: keyboard order, focus ring, hover ----------------
for (const w of [1440, 390]) {
  const { ctx, page } = await open(w);
  const stops = [];
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      const cs = getComputedStyle(e);
      return { tag: e.tagName.toLowerCase(), text: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40), href: e.getAttribute('href'), outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor}`, visible: e.getBoundingClientRect().width > 0 };
    });
    if (!s) break;
    stops.push(s);
    if (i === 0 || i === 4) await page.screenshot({ path: `${SHOTS}/${w}-focus-${i === 0 ? 'skip-link' : 'cta'}.jpg`, type: 'jpeg', quality: 70 });
  }
  const outlineOk = stops.every((s) => s.outline.startsWith('2px solid'));
  rec(`A17 tab order and 2 px outlines at ${w}`, outlineOk && stops.length >= 8, { count: stops.length, stops: stops.map((s) => `${s.text} [${s.outline.replace('rgb', '')}]`) });
  await ctx.close();
}
{
  const { ctx, page } = await open(1440);
  const card = page.locator('.card').first();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const box = await card.boundingBox();
  await page.mouse.move(5, 5);
  await page.waitForTimeout(400);
  const poll = page.evaluate(() => new Promise((res) => {
    const c = document.querySelector('.card');
    const t0 = performance.now();
    const tick = () => {
      const col = getComputedStyle(c).borderTopColor.replace(/\s/g, '');
      if (col === 'rgb(92,102,75)') res({ ms: performance.now() - t0, col });
      else if (performance.now() - t0 > 1500) res({ ms: null, col });
      else requestAnimationFrame(tick);
    };
    tick();
  }));
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const r = await poll;
  rec('A20 card border reaches rgb(92,102,75) within 250 ms (real pointer, 1440)', r.ms !== null && r.ms <= 250, r);
  await page.screenshot({ path: `${SHOTS}/1440-hover-card.jpg`, type: 'jpeg', quality: 72 });
  await ctx.close();
}

// ---------------- A16: first-load JS for / ----------------
{
  const html = await (await fetch(BASE)).text();
  // noModule scripts are legacy polyfills that modern browsers never fetch.
  const srcs = [...new Set([...html.matchAll(/<script([^>]*)>/g)].filter((m) => !/noModule/i.test(m[1])).map((m) => /src="(\/_next\/static\/[^"]+\.js)"/.exec(m[1])?.[1]).filter(Boolean))];
  let total = 0;
  const per = [];
  for (const s of srcs) {
    const buf = Buffer.from(await (await fetch(BASE + s)).arrayBuffer());
    const gz = gzipSync(buf).length;
    total += gz;
    per.push([s.split('/').pop(), gz, /gsap|ScrollTrigger/.test(buf.toString('utf8'))]);
  }
  rec('A16 first-load JS for / (script tags in HTML, gzip)', total <= 160 * 1024, { totalKB: +(total / 1024).toFixed(1), chunks: per.length, containsGsap: per.filter((x) => x[2]).map((x) => `${x[0]} ${(x[1] / 1024).toFixed(1)}KB`) });
}

// ---------------- A21: screenshots ----------------
for (const w of [1440, 390]) {
  const { ctx, page } = await open(w);
  const maxY = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < maxY; y += 500) { await page.evaluate((yy) => scrollTo(0, yy), y); await page.waitForTimeout(120); }
  await page.waitForTimeout(7000); // the card demos finish about 6 s after they start
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${SHOTS}/${w}-full.jpg`, fullPage: true, type: 'jpeg', quality: 70 });
  // Play every card demo once so the section shots show finished mocks.
  for (let i = 0; i < 5; i++) { await page.locator('.card').nth(i).scrollIntoViewIfNeeded(); await page.waitForTimeout(900); }
  await page.waitForTimeout(6500);
  const targets = [['hero', '#intro'], ['showcase', '#prototypes'], ['method', '#method'], ['close', '#contact'], ['footer', 'footer']];
  for (let i = 0; i < 5; i++) targets.push([`card-${i + 1}`, `.card >> nth=${i}`]);
  for (const [name, sel] of targets) {
    const el = page.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    // Card mocks play a live demo of up to about 5.5 s on first scroll-in; capture the settled final state.
    await page.waitForTimeout(name.startsWith('card-') ? 6500 : 1300);
    await el.screenshot({ path: `${SHOTS}/${w}-${name}.jpg`, type: 'jpeg', quality: 72 });
  }
  await ctx.close();
}

// ---------------- A31: live demo sequence, one mock mid-demo (enquiry), plus final equals static ----------------
for (const w of [1440, 390]) {
  const { ctx, page } = await open(w);
  const mock = page.locator('.mock').nth(1);
  await page.locator('.card').nth(1).scrollIntoViewIfNeeded();
  const t0 = Date.now();
  const times = [500, 1300, 2100, 2900, 3500, 4400];
  const shots = [];
  for (const t of times) {
    await page.waitForTimeout(Math.max(0, t - (Date.now() - t0)));
    shots.push({ t: Date.now() - t0, data: (await mock.screenshot({ type: 'jpeg', quality: 78 })).toString('base64') });
  }
  const cw = w === 1440 ? 340 : 280;
  const html = `<body style="margin:0;background:#000;display:flex;flex-wrap:wrap;gap:4px;width:${(cw + 4) * 3}px;font:12px monospace;color:#fff">${shots.map((p) => `<div><img width="${cw}" src="data:image/jpeg;base64,${p.data}"><div>t=${p.t} ms</div></div>`).join('')}</body>`;
  const sheet = await ctx.newPage();
  await sheet.setViewportSize({ width: (cw + 4) * 3, height: 700 });
  await sheet.setContent(html);
  await sheet.waitForTimeout(300);
  await sheet.screenshot({ path: `${SHOTS}/${w}-demo-enquiry-strip.jpg`, type: 'jpeg', quality: 78, fullPage: true });
  // The demo moves between the first and last frame, so a mock that never played would fail here.
  const moved = shots[0].data !== shots[shots.length - 1].data;
  rec(`A31 demo strip captured at ${w}, first and last frames differ`, shots.length === times.length && moved, { frames: shots.length, moved });
  await ctx.close();
}
for (const w of [1440, 390, 360]) {
  const stat = await browser.newContext({ viewport: { width: w, height: 800 }, javaScriptEnabled: false });
  const sp = await stat.newPage();
  await sp.goto(BASE, { waitUntil: 'load' });
  const staticHtml = await sp.locator('.mock').evaluateAll((els) => els.map((e) => e.outerHTML));
  const sorted = (h) => h.replace(/ class="([^"]*)"/g, (_, c) => ` class="${c.split(' ').sort().join(' ')}"`);
  await stat.close();
  const { ctx, page } = await open(w, {}, '/');
  const heights = [];
  // Cards in one row play together, so watch every mock for data-demo=run instead of sampling one at a time.
  await page.evaluate(() => {
    window.__ran = new Set();
    const mocks = [...document.querySelectorAll('.mock')];
    const note = (e) => { if (e.getAttribute('data-demo') === 'run') window.__ran.add(mocks.indexOf(e)); };
    mocks.forEach(note);
    const mo = new MutationObserver((list) => list.forEach((m) => note(m.target)));
    mocks.forEach((e) => mo.observe(e, { attributes: true, attributeFilter: ['data-demo'] }));
  });
  for (let i = 0; i < 5; i++) {
    await page.locator('.card').nth(i).scrollIntoViewIfNeeded();
    const m = page.locator('.mock').nth(i);
    const h = [];
    for (let k = 0; k < 7; k++) { await page.waitForTimeout(1000); h.push(await m.evaluate((e) => Math.round(e.getBoundingClientRect().height))); }
    heights.push(h);
  }
  const ran = await page.evaluate(() => [...window.__ran]);
  const played = [0, 1, 2, 3, 4].map((i) => ran.includes(i));
  const finalHtml = await page.locator('.mock').evaluateAll((els) => els.map((e) => e.outerHTML));
  const same = finalHtml.map((h, i) => sorted(h) === sorted(staticHtml[i]));
  const stable = heights.map((h) => new Set(h).size === 1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  rec(`A31 every demo plays (data-demo=run seen), ends in the static state, no height change while playing, no horizontal scroll at ${w}`, played.every(Boolean) && same.every(Boolean) && stable.every(Boolean) && !overflow, { played, same, stable, overflow });
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: VP[1440], reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const armed = await page.locator('[data-demo]').count();
  rec('A31 reduced motion: demos never arm', armed === 0, { armed });
  await ctx.close();
}
// A25: an anchor jump past mocks never leaves them armed and blank.
{
  const { ctx, page } = await open(1440, {}, '/');
  await page.evaluate(() => document.getElementById('card-government').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(1500);
  const stuck = await page.locator('.mock').evaluateAll((els) => els.filter((e) => e.getAttribute('data-demo') === 'run' && e.getBoundingClientRect().bottom < -innerHeight * 0.6).length);
  rec('A25 anchor jump leaves no armed blank mock behind', stuck === 0, { stuck });
  await ctx.close();
}
// A26: phone height budget. Cards section under 1200 px (swipe row), no cropped mock and hero under 820 px at 390 and 360.
for (const w of [390, 360]) {
  const { ctx, page } = await open(w, {}, '/');
  const m = await page.evaluate(() => ({ cards: document.querySelector('.showcase').offsetHeight, hero: document.querySelector('.hero').offsetHeight, cropped: [...document.querySelectorAll('.preview')].some((p) => p.querySelector('.mock')?.scrollHeight > p.clientHeight + 1) }));
  rec(`A26 phone height budget at ${w}`, m.cards <= 1200 && m.hero <= 820 && !m.cropped, m);
  await ctx.close();
}

// A26b: phone card titles all sit on one line at the same height, so descriptions line up across the swipe row.
for (const w of [360, 390, 412, 430]) {
  const { ctx, page } = await open(w, { viewport: { width: w, height: 800 } }, '/');
  const hs = await page.evaluate(() => [...document.querySelectorAll('.card-title')].map((e) => Math.round(e.getBoundingClientRect().height)));
  rec(`A26b phone card titles share one height at ${w}`, hs.length === 5 && new Set(hs).size === 1, { hs });
  await ctx.close();
}
// A27: hero chips share one height at 1440, the first four cards match, the fifth runs full width, and the Government mock ends on its own status.
{
  const { ctx, page } = await open(1440, {}, '/');
  const m = await page.evaluate(() => ({
    chips: [...document.querySelectorAll('.chip-link')].map((e) => Math.round(e.getBoundingClientRect().height)),
    cards: [...document.querySelectorAll('.card')].map((e) => Math.round(e.getBoundingClientRect().width)),
    heights: [...document.querySelectorAll('.card')].slice(0, 4).map((e) => Math.round(e.getBoundingClientRect().height)),
    gov: document.querySelector('#card-government .board-foot').textContent,
  }));
  const ok = new Set(m.chips).size === 1 && new Set(m.cards.slice(0, 4)).size === 1 && m.cards[4] > m.cards[0] * 1.9 && new Set(m.heights).size === 1 && /Awaiting receipt/.test(m.gov);
  rec('A27 chip row, card sizes, wide fifth card and Government status at 1440', ok, m);
  await ctx.close();
}

// A29: hero composition at every viewport. Key, headline, lead, CTA and chips read as one block: no empty band
// between any two of them, no overflow, and every chip stands at least 12px clear of its neighbour on the same row.
const HERO_BAND = 140; // largest allowed run of empty ink between two hero parts, in CSS px
for (const w of [980, 1024, 1280, 1440, 1920, 390, 360]) {
  const { ctx, page } = await open(w, {}, '/');
  await page.waitForTimeout(1200);
  const m = await page.evaluate((band) => {
    const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY }; };
    const hero = box(document.querySelector('.hero'));
    const img = box(document.querySelector('.key-img'));
    const h1 = box(document.querySelector('.hero .h1'));
    const lead = box(document.querySelector('.hero-lead'));
    const cta = box(document.querySelector('.hero-actions'));
    const chipsRow = box(document.querySelector('.chips ul'));
    const lines = [...document.querySelectorAll('.hero .h1 .line')].map((l) => { const r = document.createRange(); r.selectNodeContents(l); return r.getBoundingClientRect(); });
    const textRight = Math.max(...lines.map((r) => r.right));
    // Empty ink between key and headline: vertical gap when stacked, horizontal gap when side by side.
    const gapY = h1.t - img.b;
    const gapX = img.l - textRight;
    const overlapY = Math.min(img.b, cta.b) - Math.max(img.t, h1.t);
    // Largest vertical run with no hero part in it, from the top of the hero to the top of the chip row.
    const parts = [img, h1, lead, cta, chipsRow].map((p) => [p.t, p.b]).sort((x, y) => x[0] - y[0]);
    let reach = hero.t, maxBand = 0;
    for (const [t, bb] of parts) { maxBand = Math.max(maxBand, t - reach); reach = Math.max(reach, bb); }
    const links = [...document.querySelectorAll('.chip-link')].map(box);
    let minGap = Infinity, touch = false;
    for (let i = 0; i < links.length; i++) for (let j = i + 1; j < links.length; j++) {
      const a = links[i], c = links[j];
      const sameRow = a.t < c.b - 1 && c.t < a.b - 1;
      if (!sameRow) continue;
      const g = Math.max(c.l - a.r, a.l - c.r);
      minGap = Math.min(minGap, g);
      if (g < 12) touch = true;
    }
    const clipped = [...document.querySelectorAll('.chip-link')].some((e) => { const n = e.querySelector('.chip-name'); const r = n.getBoundingClientRect(); const rr = e.getBoundingClientRect(); return r.right > rr.right + 0.5 || n.scrollWidth > n.clientWidth + 1; });
    const arrowHit = [...document.querySelectorAll('.chip-link')].some((e) => { const n = e.querySelector('.chip-name').getBoundingClientRect(); const a = e.querySelector('.chip-arrow'); if (!a || getComputedStyle(a).display === 'none') return false; return n.right > a.getBoundingClientRect().left - 4; });
    const numbered = [...document.querySelectorAll('.chip-link')].some((e) => /\b0\d\b/.test(e.textContent));
    return { heroH: Math.round(hero.b - hero.t), maxBand: Math.round(maxBand), gapY: Math.round(gapY), gapX: Math.round(gapX), overlapY: Math.round(overlapY), minChipGap: Math.round(minGap), touch, clipped, arrowHit, numbered, sw: document.documentElement.scrollWidth, iw: innerWidth, keyW: Math.round(img.r - img.l), band };
  }, HERO_BAND);
  await page.screenshot({ path: `${SHOTS}/${w}x${VP[w].height}-hero.png`, clip: { x: 0, y: 0, width: VP[w].width, height: Math.min(VP[w].height, 1300) } });
  const side = w >= 900;
  const ok = m.sw <= m.iw && !m.touch && !m.clipped && !m.arrowHit && !m.numbered && m.heroH <= 900 && m.maxBand <= HERO_BAND
    && (side ? m.overlapY >= m.keyW * 0.8 && m.gapX <= m.iw * 0.45 : m.gapY <= 8);
  rec(`A29 hero composes at ${w}x${VP[w].height}`, ok, m);
  await ctx.close();
}

// A30: reveals fail open. A full-page capture taken without scrolling shows every section: nothing below the fold
// is armed (hidden), so the showcase and method render in full.
for (const w of [1440, 980, 390]) {
  const { ctx, page } = await open(w, {}, '/');
  const m = await page.evaluate(() => {
    const hidden = [...document.querySelectorAll('[data-reveal], [data-card] .preview')].filter((e) => {
      const cs = getComputedStyle(e);
      return Number(cs.opacity) < 0.99 || (cs.clipPath !== 'none' && cs.clipPath !== 'inset(0px)');
    }).length;
    return { armed: document.querySelectorAll('[data-arm]').length, hidden };
  });
  await page.screenshot({ path: `${SHOTS}/${w}-fast-full.jpg`, fullPage: true, type: 'jpeg', quality: 60 });
  rec(`A30 fast full-page capture shows every section at ${w}`, m.armed === 0 && m.hidden === 0, m);
  await ctx.close();
}

// A28: phone cards share one width, hero chips hold one line, and the cards list is a tab stop only while it scrolls.
for (const w of [390, 360, 1440]) {
  const { ctx, page } = await open(w, {}, '/');
  const m = await page.evaluate(() => {
    const cards = document.querySelector('.cards');
    return {
      widths: [...document.querySelectorAll('.cards > li')].map((e) => e.offsetWidth),
      chips: [...document.querySelectorAll('.chip-link')].map((e) => Math.round(e.getBoundingClientRect().height)),
      lines: [...document.querySelectorAll('.chip-name')].map((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight))),
      scrolls: cards.scrollWidth > cards.clientWidth + 1,
      tab: cards.getAttribute('tabindex'),
    };
  });
  const ok = new Set(w >= 900 ? m.widths.slice(0, 4) : m.widths).size === 1 && new Set(m.chips).size === 1 && m.lines.every((n) => n === 1) && (m.scrolls ? m.tab === '0' : m.tab === null);
  rec(`A28 card widths, chip lines and cards tab stop at ${w}`, ok, m);
  await ctx.close();
}

// ---------------- A21: CTA frame strip via CDP screencast ----------------
for (const w of [1440, 390]) {
  const { ctx, page } = await open(w);
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', (f) => {
    frames.push({ t: f.metadata.timestamp * 1000, data: f.data });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 55, maxWidth: VP[w].width, maxHeight: VP[w].height, everyNthFrame: 1 });
  await page.waitForTimeout(500);
  const tClick = Date.now();
  await page.locator('.hero-cta').click();
  await page.waitForTimeout(1500);
  await cdp.send('Page.stopScreencast');
  const times = [0, 100, 200, 320, 450, 600, 720];
  const pick = times.map((t) => {
    let best = null;
    for (const f of frames) if (best === null || Math.abs(f.t - tClick - t) < Math.abs(best.t - tClick - t)) best = f;
    return { want: t, got: Math.round(best.t - tClick), data: best.data };
  });
  const cw = w === 1440 ? 360 : 180;
  const html = `<body style="margin:0;background:#000;display:flex;flex-wrap:wrap;gap:4px;width:${(cw + 4) * 4}px;font:12px monospace;color:#fff">${pick.map((p) => `<div><img width="${cw}" src="data:image/jpeg;base64,${p.data}"><div>t=${p.want} ms (frame at ${p.got})</div></div>`).join('')}</body>`;
  const sheet = await ctx.newPage();
  await sheet.setViewportSize({ width: (cw + 4) * 4, height: 700 });
  await sheet.setContent(html);
  await sheet.waitForTimeout(300);
  await sheet.screenshot({ path: `${SHOTS}/${w}-cta-transition-strip.jpg`, type: 'jpeg', quality: 75, fullPage: true });
  rec(`A21 CTA frame strip at ${w}`, frames.length > 8, { screencastFrames: frames.length, picked: pick.map((p) => `${p.want}->${p.got}`) });
  await ctx.close();
}

await writeFile('.verify/verify-results.json', JSON.stringify(results, null, 2) + '\n');
await browser.close();
server.kill();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
