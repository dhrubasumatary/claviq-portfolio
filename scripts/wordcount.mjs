// Counts rendered visible words per section. Usage: node scripts/wordcount.mjs [url]
const PW = process.env.VERIFY_PW;
if (!PW) throw new Error('Set VERIFY_PW to the path of playwright/index.mjs');
const { chromium } = await import(PW);
const BASE = process.argv[2] || 'http://localhost:3000/';
const SEL = { header: '[data-header]', hero: '#intro', prototypes: '#prototypes', 'prototypes (card text only)': '#prototypes .card-body, #prototypes .section-head', method: '#method', contact: '#contact', footer: '.site-footer' };
const words = (s) => (s.match(/\S+/g) || []).length;
const browser = await chromium.launch();
const out = {};
for (const w of [1440, 390]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const row = {};
  for (const [k, sel] of Object.entries(SEL)) {
    row[k] = await page.$$eval(sel, (els) => els.map((e) => {
      const c = e.cloneNode(true);
      // SplitWords renders the visible words in aria-hidden .line spans and a duplicate in .sr-only, so drop .sr-only and keep aria-hidden .line spans.
      c.querySelectorAll('.sr-only').forEach((n) => n.remove());
      c.querySelectorAll('[aria-hidden="true"]').forEach((n) => { if (!n.closest('.line') && !n.classList.contains('line')) n.remove(); });
      return c.textContent || '';
    }).join(' '));
    row[k] = words(row[k].replace(/\s+/g, ' '));
  }
  row['sample mocks (inside cards, not in total)'] = words(await page.$$eval('.preview', (els) => els.map((e) => e.textContent).join(' ')));
  row.total = ['header', 'hero', 'prototypes', 'method', 'contact', 'footer'].reduce((a, k) => a + row[k], 0);
  out[w] = row;
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
