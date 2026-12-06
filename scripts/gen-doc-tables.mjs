// Rewrites the generated blocks in docs/*.md from docs/verify-results.json and docs/wordcount-results.json,
// so numbers in the docs cannot drift from the recorded runs. Usage: node scripts/gen-doc-tables.mjs
// Blocks sit between <!-- gen:NAME --> and <!-- /gen:NAME -->. Hand-written text outside them is untouched.
// Refresh the inputs first: npm run verify:browser, and node scripts/wordcount.mjs > docs/wordcount-results.json
import { readFile, writeFile } from 'node:fs/promises';

const read = async (p) => JSON.parse(await readFile(p, 'utf8'));
const verify = await read('docs/verify-results.json');
const words = await read('docs/wordcount-results.json');

const short = (d) => {
  const s = typeof d === 'string' ? d : JSON.stringify(d);
  return (s.length > 110 ? s.slice(0, 107) + '...' : s).replace(/\|/g, '\\|');
};
const find = (re) => verify.find((r) => re.test(r.id));

const blocks = {
  'browser-checks': () => [
    '| Check | Result | Detail |',
    '| --- | --- | --- |',
    ...verify.map((r) => `| ${r.id.replace(/\|/g, '\\|')} | ${r.pass ? 'Pass' : '**Fail**'} | \`${short(r.detail)}\` |`),
    '',
    `${verify.filter((r) => r.pass).length} of ${verify.length} browser checks passed in the recorded run.`,
  ].join('\n'),
  headline: () => {
    const js = find(/^A16/)?.detail;
    const a9 = find(/^A9 dither/)?.detail;
    return [
      `- First-load JS for \`/\`: ${js?.totalKB} KB gzip in ${js?.chunks} chunks (gate 160 KB).`,
      `- A9 dither paint cost: ${a9?.frames} frames, mean ${a9?.mean_ms} ms (gate 2), max ${a9?.max_ms} ms (gate 6), ${a9?.over_6ms} over 6 ms. ${find(/^A9 dither/)?.pass ? 'Pass.' : 'Fail.'}`,
    ].join('\n');
  },
  wordcount: () => {
    const keys = Object.keys(words['1440']);
    const same = JSON.stringify(words['1440']) === JSON.stringify(words['390']);
    return [
      `Counts at 1440${same ? ' (identical at 390)' : ''}:`,
      '',
      '| Section | Words |',
      '| --- | --- |',
      ...keys.map((k) => `| ${k} | ${words['1440'][k]} |`),
      ...(same ? [] : ['', 'The 390 counts differ:', '', '| Section | Words |', '| --- | --- |', ...keys.map((k) => `| ${k} | ${words['390'][k]} |`)]),
    ].join('\n');
  },
};

for (const file of ['docs/VERIFICATION.md', 'docs/COPY-WORDCOUNT.md']) {
  let text = await readFile(file, 'utf8');
  for (const [name, make] of Object.entries(blocks)) {
    const re = new RegExp(`(<!-- gen:${name} -->)[\\s\\S]*?(<!-- /gen:${name} -->)`);
    if (re.test(text)) text = text.replace(re, `$1\n${make()}\n$2`);
  }
  await writeFile(file, text);
}
