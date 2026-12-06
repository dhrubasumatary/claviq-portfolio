// Captures the hero opening as a frame strip and measures time to settled.
// Usage: VERIFY_PW=... node scripts/opening-strip.mjs   (needs `next start` on VERIFY_PORT, default 3100)
import { writeFile } from 'node:fs/promises';
const PW = process.env.VERIFY_PW;
if (!PW) throw new Error('Set VERIFY_PW to the path of playwright/index.mjs');
const { chromium } = await import(PW);
const BASE = `http://localhost:${process.env.VERIFY_PORT || '3100'}`;
const VP = { 1440: { width: 1440, height: 900 }, 390: { width: 390, height: 844 } };
const WANT = [0, 150, 300, 500, 700, 900, 1100, 1400];
const browser = await chromium.launch();
const out = {};
for (const w of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: VP[w] });
  await ctx.addInitScript(() => {
    window.__open = { settled: null, veilGone: null };
    const tick = () => {
      const t = performance.now();
      const heroAnims = document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity && !a.timeline?.axis && a.effect?.target?.closest?.('.hero, .chips'));
      const veil = document.querySelector('.hero-veil');
      if (window.__open.veilGone === null && document.documentElement.dataset.intro === 'done') window.__open.veilGone = t;
      if (document.querySelector('.chips li') && !heroAnims.length && !veil && window.__open.settled === null && t > 300) window.__open.settled = t;
      if (t < 4000) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', (f) => {
    frames.push({ t: f.metadata.timestamp * 1000, data: f.data });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: VP[w].width, maxHeight: VP[w].height, everyNthFrame: 1 });
  await page.goto(BASE, { waitUntil: 'commit' });
  const t0 = frames.length ? frames[0].t : Date.now();
  await page.waitForTimeout(2500);
  await cdp.send('Page.stopScreencast');
  const first = frames[0].t;
  const pick = WANT.map((t) => {
    let best = frames[0];
    for (const f of frames) if (Math.abs(f.t - first - t) < Math.abs(best.t - first - t)) best = f;
    return { want: t, got: Math.round(best.t - first), data: best.data };
  });
  const cw = w === 1440 ? 360 : 180;
  const html = `<body style="margin:0;background:#000;display:flex;flex-wrap:wrap;gap:4px;width:${(cw + 4) * 4}px;font:12px monospace;color:#fff">${pick.map((p) => `<div><img width="${cw}" src="data:image/jpeg;base64,${p.data}"><div>t=${p.want} ms (frame at ${p.got})</div></div>`).join('')}</body>`;
  const sheet = await ctx.newPage();
  await sheet.setViewportSize({ width: (cw + 4) * 4, height: 700 });
  await sheet.setContent(html);
  await sheet.waitForTimeout(300);
  await sheet.screenshot({ path: `docs/screenshots/${w}-opening-strip.jpg`, type: 'jpeg', quality: 75, fullPage: true });
  const m = await page.evaluate(() => window.__open);
  out[w] = { settledMsFromNavStart: m.settled && Math.round(m.settled), veilGoneMs: m.veilGone && Math.round(m.veilGone), frames: frames.length };
  console.log(w, JSON.stringify(out[w]));
  await ctx.close();
}
await browser.close();
