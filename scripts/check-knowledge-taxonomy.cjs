#!/usr/bin/env node
// Regression check for nine-pathway classification. No external dependencies.
// Run from repository root: node scripts/check-knowledge-taxonomy.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const zlib = require('node:zlib');
const vm = require('node:vm');
const html = fs.readFileSync('index.html','utf8');
const original = JSON.parse(zlib.inflateRawSync(Buffer.from(
  html.match(/const PAYLOAD_B64 = "([^"]+)"/)[1], 'base64'
)).toString('utf8'));
const start = html.indexOf('const NOV_2026_CURATION = ');
const end = html.indexOf('const NOV_2026_AUDIT = DATA.meta.auditSummary;');
assert.ok(start >= 0 && end > start, 'Missing Knowledge bootstrap');
new vm.Script([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]);
(new Function('DATA',html.slice(start,end)+'return DATA;'))(original);
const sub = original.polymath51;
const layers = {
  mastery: sub.filter(s=>s.knowledgeLayer==='mastery'),
  world: sub.filter(s=>s.knowledgeLayer==='world'),
  great: sub.filter(s=>s.knowledgeLayer==='great-nonfiction'),
  recent: sub.filter(s=>s.knowledgeLayer==='recent-nonfiction'),
  foundational: sub.filter(s=>s.knowledgeLayer==='foundational-108')
};
assert.equal(sub.length,107);
assert.equal(sub.reduce((n,s)=>n+s.books.length,0),949);
assert.deepEqual(Object.fromEntries(Object.entries(layers).map(([k,v])=>[k,v.length])),
 {mastery:9,world:23,great:8,recent:3,foundational:64});
assert.deepEqual(Object.fromEntries(Object.entries(layers).map(([k,v])=>[k,v.reduce((n,s)=>n+s.books.length,0)])),
 {mastery:264,world:208,great:249,recent:100,foundational:128});
for(const [id,count,domain] of [
  ['rhetoric-writing-craft',25,'12 · Language, Literature, Arts & Culture'],
  ['entrepreneurship-venture',25,'10 · Economics, Business & Management']
]){
 const match=sub.find(s=>s.id===id);
 assert.ok(match && match.knowledgeLayer==='mastery');
 assert.equal(match.knowledgeDomain,domain);
 assert.equal(match.books.length,count);
 assert.equal(new Set(match.books.map(b=>b.workId)).size,count);
}
assert.equal(new Set(layers.world.map(s=>s.knowledgeDomain)).size,4);
for(const id of ['ksec-btn-curriculum','ksec-btn-nonfiction','knowledge-collection-nav','knowledge-breadcrumb',
  'knowledge-workspace','knowledge-search-scope','poly-stage-filter','poly-subject-list','poly-active-subject-panel']){
  assert.ok(html.includes(`id="${id}"`),`Missing Knowledge navigation control: ${id}`);
}
const all=[...original.world100.flatMap(s=>s.books),...original.short250,...original.gems350,
 ...original.nonNovel500,...original.india150,...original.scifi100,...sub.flatMap(s=>s.books)];
assert.equal(all.length,3080);
assert.equal(new Set(all.map(b=>b.workId)).size,2811);
console.log('PASS: Nine mastery paths, 23 ReadingAtlas-inspired Explore subjects, Great/Recent Nonfiction, and 64 Foundational Atlas subjects; 107 Knowledge subjects');
