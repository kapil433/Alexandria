#!/usr/bin/env node
// Alexandria Knowledge Library regression test. Run: node scripts/check-knowledge-library.cjs
const fs=require('node:fs');
const zlib=require('node:zlib');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const vm=require('node:vm');

const html=fs.readFileSync('index.html','utf8');
const inputScripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(inputScripts.length,1,'Unexpected embedded application script count');
new vm.Script(inputScripts[0][1],{filename:'Alexandria index.html'});

function readCatalogue(source,includeRegistry=false){
  const b64=source.match(/const PAYLOAD_B64 = "([^"]+)"/)?.[1];
  assert.ok(b64,'Original embedded Alexandria catalogue missing');
  const data=JSON.parse(zlib.inflateRawSync(Buffer.from(b64,'base64')).toString('utf8'));
  const start=source.indexOf('const NOV_2026_CURATION = ');
  const end=source.indexOf(includeRegistry?'/* Curated Cross-Disciplinary Mental Models':'const NOV_2026_AUDIT = DATA.meta.auditSummary;');
  assert.ok(start>=0 && end>start,'Content bootstrap boundaries missing');
  const result=includeRegistry?'return {DATA,WORK_BY_ID,ALL_PLACEMENTS,WORK_ID_ALIASES,POLYMATH_ORIENTATION_BOOK};':'return DATA;';
  return new Function('DATA',source.slice(start,end)+result)(data);
}

const actual=readCatalogue(html);
const baseline=process.argv.find(arg=>arg.startsWith('--compare='))?.slice('--compare='.length);
if(baseline){
  const previous=execFileSync('git',['show',`${baseline}:index.html`],{encoding:'utf8',maxBuffer:16*1024*1024});
  assert.deepEqual(actual,readCatalogue(previous),`Catalogue content, metadata or reading order differs from ${baseline}`);
  assert.deepEqual(readCatalogue(html,true),readCatalogue(previous,true),`Canonical registry, cross-listings or orientation book differ from ${baseline}`);
  console.log(`PASS: entire catalogue and metadata exactly match ${baseline}`);
}
const subjects=actual.polymath51;
const totals=subjects.reduce((n,s)=>n+s.books.length,0);
assert.equal(subjects.length,97);
assert.equal(totals,929);
for(const [layer,count] of [['mastery',9],['world',23],['great-nonfiction',8],['recent-nonfiction',3],['foundational-108',54]]){
  assert.equal(subjects.filter(s=>s.knowledgeLayer===layer).length,count,layer);
}
const stages=['1. Orientation','2. Foundations','3. Core Understanding','4. Advanced Study','5. Mastery / Research'];
const mastery=subjects.filter(s=>s.knowledgeLayer==='mastery');
for(const subject of mastery){
  assert.ok(subject.books.length>=25,subject.id+' too short');
  assert.ok(subject.books.every(x=>stages.includes(x.stage)),subject.id+' bad stage');
  assert.deepEqual(subject.books.map(x=>stages.indexOf(x.stage)).slice().sort((a,b)=>a-b),subject.books.map(x=>stages.indexOf(x.stage)),subject.id+' stages out of order');
  assert.ok(subject.books.every(x=>x.title && x.author && x.workId && x.why),'Missing mastery metadata');
}
const great=subjects.filter(s=>s.knowledgeLayer==='great-nonfiction').flatMap(s=>s.books);
const recent=subjects.filter(s=>s.knowledgeLayer==='recent-nonfiction').flatMap(s=>s.books);
assert.equal(great.length,249);
assert.equal(new Set(great.map(x=>x.workId)).size,248,'Great Nonfiction: 249 placements, 248 distinct works (The Invention of Nature sits on two shelves)');
assert.equal(recent.length,100);
assert.equal(new Set(recent.map(x=>x.workId)).size,100);
assert.ok(recent.every(x=>['2024','2025','2026'].includes(String(x.year))));
assert.ok(recent.every(x=>x.sourceUrl && /^https:\/\//.test(x.sourceUrl) && x.recognition));
assert.ok(great.some(x=>x.title.includes('Gödel, Escher, Bach')),'Missing key interdisciplinary masterpiece');
const source=JSON.parse(fs.readFileSync('data/foundational-atlas-2026.json','utf8'));
const atlas=subjects.filter(s=>s.knowledgeLayer==='foundational-108');
const atlasBooks=atlas.flatMap(s=>s.books);
assert.equal(source.meta.subjectCount,54);
assert.equal(source.meta.bookCount,108);
assert.equal(atlasBooks.length,108);
assert.equal(new Set(atlasBooks.map(b=>b.workId)).size,108,'Each recommendation should reference a distinct work');
assert.deepEqual(source.subjects.flatMap(s=>s.books),source.booksFlat,'Source nested and flat recommendations differ');
assert.equal(new Set(atlas.map(s=>s.cluster)).size,7);
for(const [i,subject] of atlas.entries()){
  const expected=source.subjects[i];
  for(const key of ['id','subject','cluster','existingAlexandriaMapping','gapNote']){
    assert.equal(subject[key],expected[key],`${subject.id}: ${key}`);
  }
  assert.equal(subject.order,expected.subjectOrder);
  assert.deepEqual(subject.books.map(b=>b.slot),['foundational','engaging']);
  for(const [k,book] of subject.books.entries()){
    const ref=expected.books[k];
    assert.equal(book.sourceWorkId,ref.workId,'Source recommendation ID must be retained');
    for(const field of ['title','author','year','editionDate','cost','sourceUrl','why','limitations','slotLabel','alexandriaStatus','existingAlexandriaMapping']){
      assert.equal(book[field],ref[field],`${ref.workId}: ${field}`);
    }
    assert.equal(book.url,ref.sourceUrl);
    assert.equal(book.linkLabel,'Source / Edition');
  }
}
const originalBooks=[
  ...actual.world100.flatMap(c=>c.books),...actual.short250,...actual.gems350,
  ...actual.nonNovel500,...actual.india150,...actual.scifi100,
  ...subjects.filter(s=>s.knowledgeLayer!=='foundational-108').flatMap(s=>s.books)
];
assert.equal(originalBooks.length,2952);
const originalIds=new Set(originalBooks.map(b=>b.workId));
assert.equal(originalIds.size,2724);
const books=[...originalBooks,...atlasBooks];
assert.equal(books.length,3060);
assert.equal(atlasBooks.filter(b=>originalIds.has(b.workId)).length,32,'Shared works must preserve existing reading IDs');
assert.equal(new Set(books.map(b=>b.workId)).size,2800,'Catalogue unique works excluding the orientation book');
assert.ok(books.every(x=>x.title&&x.author&&x.workId));
assert.equal(actual.authors100.length,102);
assert.equal(actual.world100.length,101);
console.log('PASS: 9 mastery / 23 Explore / 8 Great Nonfiction / 3 Recent Nonfiction / 54 Foundational Atlas subjects; 97 subjects / 929 Knowledge placements');
