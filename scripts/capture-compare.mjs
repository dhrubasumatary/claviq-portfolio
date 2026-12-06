// Captures after/flax first-viewport shots (4.5 s settle) and key close crops into docs/screenshots.
// Usage: VERIFY_PW=... node scripts/capture-compare.mjs  (needs `next start` on :3100; flax needs network)
const PW = process.env.VERIFY_PW;
if (!PW) throw new Error('Set VERIFY_PW to the path of playwright/index.mjs');
const { chromium } = await import(PW);
const OUT = 'docs/screenshots';
const b = await chromium.launch();
const sites = { after: 'http://localhost:3100/', flax: 'https://claviq-flax.vercel.app' };
const dev = { 1440: { viewport: { width: 1440, height: 900 } }, 390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } };
for (const [name, url] of Object.entries(sites)) for (const w of [1440, 390]) {
  const ctx = await b.newContext(dev[w]);
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 40000 });
  await p.waitForTimeout(4500);
  await p.screenshot({ path: `${OUT}/${name}-${w}.jpg`, type: 'jpeg', quality: 82 });
  if (w === 1440) {
    // key crop: right half of the hero, zoomed 2x
    const c2 = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const p2 = await c2.newPage();
    await p2.goto(url, { waitUntil: 'domcontentloaded', timeout: 40000 });
    await p2.waitForTimeout(4500);
    await p2.screenshot({ path: `${OUT}/${name}-1440-close.jpg`, type: 'jpeg', quality: 85, clip: { x: 760, y: 120, width: 640, height: 640 } });
    await c2.close();
  }
  await ctx.close();
}
await b.close();
