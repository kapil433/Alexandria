#!/usr/bin/env node
// December 2026: one book, one entry. Fails if the same book appears under two work IDs
// (a long and a short title, or "&" vs "and" in the author), and checks the curriculum
// orientation book and the separate synthesis prompt sets.
// Run from the repository root: node scripts/check-duplicate-books.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const zlib = require('node:zlib');

const html = fs.readFileSync('index.html', 'utf8');
const DATA = JSON.parse(zlib.inflateRawSync(Buffer.from(html.match(/const PAYLOAD_B64 = "([^"]+)"/)[1], 'base64')).toString('utf8'));
const start = html.indexOf('const NOV_2026_CURATION = ');
const end = html.indexOf('/* Curated Cross-Disciplinary Mental Models');
const { WORK_BY_ID, WORK_ID_ALIASES, DUPLICATE_CONSOLIDATION, POLYMATH_ORIENTATION_BOOK } =
  new Function('DATA', html.slice(start, end) + ';return { WORK_BY_ID, WORK_ID_ALIASES, DUPLICATE_CONSOLIDATION, POLYMATH_ORIENTATION_BOOK };')(DATA);

const strip = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const baseTitle = t => strip(t).replace(/\s*[\(\[].*$/, '').split(/\s*[:;—–]\s*|\s+-\s+/)[0]
  .replace(/^(the|a|an)\s+/, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '');
const surname = a => {
  const first = strip(a).split(/\s*(?:&|,| and |\/| with )\s*/)[0].replace(/\(.*?\)/g, '').trim().split(/\s+/);
  return (first[first.length - 1] || '').replace(/[^a-z]/g, '');
};
// Different works that share a short title on purpose.
const DISTINCT = [/Hackers/, /Mythical Man-Month/, /Maximum City/, /System Design Interview/];

const groups = new Map();
for (const w of WORK_BY_ID.values()) {
  const key = baseTitle(w.title) + '|' + surname(w.author);
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(w);
}
const unexpected = [...groups.values()].filter(g => g.length > 1 && !g.some(w => DISTINCT.some(re => re.test(w.title))));
assert.deepEqual(unexpected.map(g => g.map(w => `${w.title} / ${w.author}`)), [], 'Same book listed under more than one work ID');

for (const alias of WORK_ID_ALIASES.keys()) assert.ok(!WORK_BY_ID.has(alias), `Alias ${alias} must not be a separate work`);
assert.equal(DUPLICATE_CONSOLIDATION.groups, 66);
assert.equal(DUPLICATE_CONSOLIDATION.repeatedCopiesRemoved, 32);

// No list (country, theme, subject, shelf) shows the same work twice.
const lists = [...DATA.world100.map(c => c.books), DATA.short250, DATA.gems350, DATA.nonNovel500, DATA.india150, DATA.scifi100, ...DATA.polymath51.map(s => s.books)];
for (const list of lists) assert.equal(new Set(list.map(b => b.workId)).size, list.length, 'A list repeats a work');

const burke = WORK_BY_ID.get(POLYMATH_ORIENTATION_BOOK.workId);
assert.ok(burke && burke.author === 'Peter Burke' && burke.year === '2020', 'Curriculum orientation book missing');
assert.equal(burke.collections[0].knowledgeLayer, 'curriculum-orientation');

for (const marker of ['SYNTHESIS_PROMPT_SETS', 'curriculum: {', 'nonfiction: {', 'general: {', 'applySynthesisPrompts(synthesisModeFor(b))',
  'id="ksec-btn-curriculum"', 'id="ksec-btn-nonfiction"', 'function migrateAliasedUserRecords()']) {
  assert.ok(html.includes(marker), `Missing ${marker}`);
}
console.log(`PASS: ${WORK_BY_ID.size} unique works; ${DUPLICATE_CONSOLIDATION.groups} duplicate titles merged, ${DUPLICATE_CONSOLIDATION.repeatedCopiesRemoved} repeated list entries removed; orientation book and separate synthesis prompts present`);
