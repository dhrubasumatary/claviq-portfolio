// A18 and A20 (arrow): needs a build where the first card has a url. Usage:
//   set `url` of the first entry in lib/prototypes.ts, `npm run build`, `node scripts/verify-live-card.mjs`, then revert and rebuild.
import { spawn } from 'node:child_process';
const PW = process.env.VERIFY_PW;
if (!PW) throw new Error('Set VERIFY_PW to the path of playwright/index.mjs');
const { chromium } = await import(PW);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const server = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', '3101'], { env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }, stdio: 'ignore' });
for (let i = 0; i < 60; i++) { try { if ((await fetch('http://localhost:3101')).ok) break; } catch {} await sleep(500); }
const b = await chromium.launch();
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto('http://localhost:3101');
await page.waitForTimeout(1500);
const a = await page.evaluate(() => {
  const l = document.querySelector('.card-live a');
  return l && { tag: l.tagName, target: l.target, rel: l.rel, href: l.getAttribute('href'), live: document.querySelectorAll('.card-live').length, hashLinks: document.querySelectorAll('a[href="#"]').length };
});
console.log('A18 live card', JSON.stringify(a));
const ok18 = a && a.tag === 'A' && a.target === '_blank' && a.rel === 'noopener noreferrer' && a.live === 1 && a.hashLinks === 0;
const card = page.locator('.card-live');
await card.scrollIntoViewIfNeeded();
await page.waitForTimeout(1500);
const box = await card.boundingBox();
await page.mouse.move(5, 5);
await page.waitForTimeout(500);
const poll = page.evaluate(() => new Promise((res) => {
  const ar = document.querySelector('.card-live .arrow');
  let t0 = 0;
  // Start the clock on the hover itself, not before the mouse move is dispatched.
  document.querySelector('.card-live').addEventListener('pointerenter', () => { t0 = performance.now(); requestAnimationFrame(tick); }, { once: true });
  // If pointerenter never fires the clock never starts, so resolve anyway instead of hanging.
  setTimeout(() => res({ ms: null, tf: null }), 3000);
  const tick = () => {
    const tf = getComputedStyle(ar).transform;
    if (tf === 'matrix(1, 0, 0, 1, 3, -3)') res({ ms: performance.now() - t0, tf });
    else if (performance.now() - t0 > 1500) res({ ms: null, tf });
    else requestAnimationFrame(tick);
  };
}));
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
const r = await poll;
console.log('A20 arrow', JSON.stringify(r));
await page.screenshot({ path: 'docs/screenshots/1440-hover-live-card.jpg', type: 'jpeg', quality: 72 });
await b.close(); server.kill();
// Plan gate is 400 ms. The arrow transition is itself 400 ms, so this gate is strict and is reported as measured.
const ok20 = r.ms !== null && r.ms <= 400;
console.log(ok18 && ok20 ? 'PASS' : 'FAIL');
process.exit(ok18 && ok20 ? 0 : 1);
