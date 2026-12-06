// Side-by-side compare: ours (left) vs claviq-flax (right), per area and width.
// Usage: next start -p 3000, then `npm run compare` (flax needs network).
// Env: OURS (default http://localhost:3000), OUT (default docs/screenshots), AREAS (comma list), VERIFY_PW.
import { mkdirSync } from 'node:fs';
const PW = process.env.VERIFY_PW;
if (!PW) throw new Error('Set VERIFY_PW to the path of playwright/index.mjs');
const { chromium } = await import(PW);
const OURS = process.env.OURS || 'http://localhost:3000/';
const FLAX = 'https://claviq-flax.vercel.app/';
const OUT = process.env.OUT || 'docs/screenshots';
const MAX_H = 1400; // css px, caps tall regions so the JPEG stays readable
const areas = {
  hero: ['#intro', '.hero'],
  cards: ['#prototypes', '#industries'],
  method: ['#method', '#how-we-work'],
  close: ['#contact', '.closing-band'],
  footer: ['footer.site-footer', 'footer.site-footer'],
  header: ['header.site-header', 'header.site-header'],
};
const widths = {
  1440: { viewport: { width: 1440, height: 900 } },
  390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  // Extra shapes: the hero only, since that is the area that depends on the screen's aspect ratio.
  980: { viewport: { width: 980, height: 2100 }, heroOnly: true },
  1024: { viewport: { width: 1024, height: 1366 }, heroOnly: true },
  1280: { viewport: { width: 1280, height: 800 }, heroOnly: true },
  1920: { viewport: { width: 1920, height: 1080 }, heroOnly: true },
  360: { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, heroOnly: true },
};
const only = process.env.AREAS ? process.env.AREAS.split(',').map((a) => a.trim()).filter(Boolean) : Object.keys(areas);
const bad = only.filter((a) => !(a in areas));
if (bad.length) throw new Error(`Unknown AREAS: ${bad.join(', ')}. Known: ${Object.keys(areas).join(', ')}`);
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();

async function shoot(url, sel, w) {
  const { heroOnly, ...ctxOpts } = widths[w];
  const ctx = await b.newContext(ctxOpts);
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.waitForTimeout(3000);
  // walk the page so scroll-triggered reveals fire, then return to the target
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 500) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(90); }
  if (!sel.includes('header')) await p.addStyleTag({ content: 'header.site-header{visibility:hidden!important}a[href^="#"][class*="skip"],.skip,.skip-link{display:none!important}' });
  const loc = p.locator(sel).first();
  await loc.scrollIntoViewIfNeeded();
  if (sel === '#prototypes') {
    // Our card mocks play a live demo of about 5.5 s on first scroll-in. Bring each card into view, then wait for the settled state.
    for (let i = 0; i < 5; i++) { await p.locator('.mock').nth(i).evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(700); }
    await p.waitForTimeout(6500);
    await loc.scrollIntoViewIfNeeded();
  }
  await p.waitForTimeout(1500);
  const box = await loc.boundingBox();
  let buf;
  if (sel.includes('header')) {
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800);
    buf = await p.screenshot({ type: 'png', clip: { x: 0, y: 0, width: widths[w].viewport.width, height: Math.round((await loc.boundingBox()).height) } });
  } else {
    const abs = await p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; }, sel);
    buf = await p.screenshot({ type: 'png', fullPage: true, clip: { x: 0, y: abs.y, width: widths[w].viewport.width, height: Math.min(abs.h, MAX_H) } });
  }
  await ctx.close();
  return { src: 'data:image/png;base64,' + buf.toString('base64'), h: box.height, cropped: box.height > MAX_H };
}

for (const w of Object.keys(widths)) for (const name of only) {
  if (widths[w].heroOnly && name !== 'hero') continue;
  const [o, f] = areas[name];
  const [a, c] = [await shoot(OURS, o, w), await shoot(FLAX, f, w)];
  const ctx = await b.newContext({ viewport: { width: Number(w) * 2 + 8, height: 400 } });
  const p = await ctx.newPage();
  await p.setContent(`<style>body{margin:0;background:#444;display:flex;gap:8px;align-items:flex-start}
  figure{margin:0;position:relative;width:${w}px}img{display:block;width:${w}px}
  figcaption{position:absolute;bottom:6px;right:6px;background:#11130f;color:#d0ec91;outline:1px solid #d0ec91;font:11px/1 monospace;padding:4px 6px;z-index:2}</style>
  <figure><figcaption>OURS ${name} ${w} (${Math.round(a.h)}px${a.cropped ? `, cropped at ${MAX_H}` : ''})</figcaption><img src="${a.src}"></figure>
  <figure><figcaption>FLAX ${name} ${w} (${Math.round(c.h)}px${c.cropped ? `, cropped at ${MAX_H}` : ''})</figcaption><img src="${c.src}"></figure>`);
  await p.waitForLoadState('load');
  await p.waitForTimeout(200);
  await p.screenshot({ path: `${OUT}/compare-${name}-${w}.jpg`, type: 'jpeg', quality: 80, fullPage: true });
  await ctx.close();
  console.log('wrote', `${OUT}/compare-${name}-${w}.jpg`);
}
await b.close();
