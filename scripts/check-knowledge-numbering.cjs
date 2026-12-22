#!/usr/bin/env node
// Regression checks for the Knowledge Explorer. Executes the real inline app against a small DOM/history model.
// Run from the repository root: node scripts/check-knowledge-numbering.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { TextDecoder, TextEncoder } = require('node:util');

function createHarness(html){
  const elements=new Map();
  const windowListeners=new Map();
  const storage=new Map();
  const document={
    activeElement:null,
    getElementById:id=>elements.get(id)||null,
    querySelector:()=>null,
    querySelectorAll:()=>[],
    createElement:tag=>makeElement(tag),
    documentElement:null,
    addEventListener:()=>{}
  };
  const makeElement=id=>{
    const classes=new Set();
    const attributes=new Map();
    return {
      id,value:'',innerHTML:'',textContent:'',dataset:{},style:{},scrollTop:0,scrollLeft:0,hidden:false,
      classList:{
        add(...names){names.forEach(n=>classes.add(n));},
        remove(...names){names.forEach(n=>classes.delete(n));},
        contains(name){return classes.has(name);},
        toggle(name,force){const on=force??!classes.has(name);if(on)classes.add(name);else classes.delete(name);return on;}
      },
      setAttribute(name,value){attributes.set(name,String(value));},getAttribute(name){return attributes.get(name)??null;},removeAttribute(name){attributes.delete(name);},
      querySelector:()=>null,querySelectorAll:()=>[],
      focus(){document.activeElement=this;},
      closest:()=>null,matches:()=>false,
      scrollTo(options){this.scrollTop=options.top??0;this.scrollLeft=options.left??0;},scrollIntoView(){},
      addEventListener(){},removeEventListener(){}
    };
  };
  for(const match of html.matchAll(/<[^>]+\bid="([\w-]+)"[^>]*>/g)){
    const el=makeElement(match[1]);
    const cls=match[0].match(/class="([^"]+)"/);
    if(cls)el.classList.add(...cls[1].split(/\s+/));
    elements.set(match[1],el);
  }
  document.documentElement=makeElement('html');
  document.body=makeElement('body');
  document.activeElement=document.body;
  const window={innerWidth:1280,scrollY:0,scrollX:0,location:{hash:''},
    addEventListener(name,fn){if(!windowListeners.has(name))windowListeners.set(name,[]);windowListeners.get(name).push(fn);},
    removeEventListener(){},
    scrollTo(x,y){if(typeof x==='object'){this.scrollX=x.left??0;this.scrollY=x.top??0;}else{this.scrollX=x??0;this.scrollY=y??0;}},
    matchMedia(query){return {matches:false,media:query,addEventListener(){},removeEventListener(){}};}
  };
  const localStorage={getItem:key=>storage.get(key)??null,setItem:(key,val)=>storage.set(key,String(val)),removeItem:key=>storage.delete(key)};
  let cursor=0;
  let entries=[{state:null,hash:''}];
  function setEntry(state,hash){entries[cursor]={state,hash};window.location.hash=hash;}
  function replay(){const entry=entries[cursor];const previous=window.location.hash;window.location.hash=entry.hash;for(const fn of windowListeners.get('popstate')||[])fn({state:entry.state});if(previous!==entry.hash)for(const fn of windowListeners.get('hashchange')||[])fn({oldURL:previous,newURL:entry.hash});}
  const history={get state(){return entries[cursor].state;},get length(){return entries.length;},
    pushState(state,_title,hash){entries=entries.slice(0,cursor+1);cursor++;setEntry(state,hash);},
    replaceState(state,_title,hash){setEntry(state,hash);},
    back(){if(cursor>0){cursor--;replay();}},forward(){if(cursor<entries.length-1){cursor++;replay();}},go(offset){cursor=Math.max(0,Math.min(entries.length-1,cursor+offset));replay();}
  };
  window.history=history;
  window.document=document;
  const context=vm.createContext({document,window,history,localStorage,console,TextDecoder,TextEncoder,atob,btoa,
    requestAnimationFrame:fn=>fn(),cancelAnimationFrame(){},setTimeout:fn=>fn(),clearTimeout(){}});
  window.requestAnimationFrame=context.requestAnimationFrame;
  window.setTimeout=context.setTimeout;
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,1);
  new vm.Script(scripts[0][1],{filename:'index.html'}).runInContext(context);
  const run=source=>vm.runInContext(source,context);
  return {run,elements,window,document,history,storage,context};
}

const h=createHarness(fs.readFileSync(process.argv[2]||'index.html','utf8'));
const {run,elements,window,history,document,storage}=h;
const data=JSON.parse(run('JSON.stringify(DATA)'));
const before=run('JSON.stringify(DATA)');
const escape=value=>run(`escapeHtml(${JSON.stringify(value)})`);
const element=id=>{const el=elements.get(id);assert.ok(el,`Missing ${id}`);return el;};
const panel=element('poly-active-subject-panel');
const directory=element('poly-subject-list');
const search=element('poly-search-input');
const stages=element('poly-stage-filter');
const scope=element('knowledge-search-scope');
const routeByLayer={mastery:'deep',world:'core','great-nonfiction':'great','recent-nonfiction':'recent','foundational-108':'foundational-108'};
const go=(route,subject='')=>run(`navigateTo('knowledge',${JSON.stringify(route)},${JSON.stringify(subject)})`);
const routeHash=hash=>{history.replaceState(null,'',hash);run('handleHashRoute()');};
const titleList=()=>[...panel.innerHTML.matchAll(/<h3 class="alx-book-title k-book-title">([\s\S]*?)<\/h3>/g)].map(m=>m[1]);
const matchingTitles=()=>[...panel.innerHTML.matchAll(/<button[^>]*class="k-search-book"[^>]*>[\s\S]*?<strong>([\s\S]*?)<\/strong>/g)].map(m=>m[1].replace(/<[^>]*>/g,''));
const bookNumbers=()=>[...panel.innerHTML.matchAll(/<span class="k-book-number">(\d+)<\/span>/g)].map(m=>m[1]);
const numbersFor=(subject,books=subject.books)=>books.map(b=>String(subject.books.indexOf(b)+1).padStart(2,'0'));
const select=subject=>run(`selectPolymathSubject(${JSON.stringify(subject)})`);
const setQuery=query=>{search.value=query;run(query?'updateKnowledgeSearch()':'clearKnowledgeSearch()');};
const visibleBooks=subject=>subject.books.map(b=>escape(b.title));
const directoryIds=()=>[...directory.innerHTML.matchAll(/selectPolymathSubject\('([^']+)'\)/g)].map(m=>m[1]);
const subjects=data.polymath51;
const explore=subjects.filter(s=>s.knowledgeLayer==='world');
const atlas=subjects.filter(s=>s.knowledgeLayer==='foundational-108');
const masters=subjects.filter(s=>s.knowledgeLayer==='mastery');
const allRoutes=['curriculum','deep','core','nonfiction','great','recent','foundational-108'];

// All collection routes and both overview routes are accessible without automatically choosing a subject.
for(const route of allRoutes){
  go(route);
  assert.equal(run('STATE.selectedSubjectId'),'');
  assert.equal(run('STATE.routeSub'),route);
  assert.equal(window.location.hash,`#knowledge/${route}`);
  assert.equal(run('STATE.knowledgeMobileView'),'browse');
  assert.ok(element('subnav-bar').classList.contains('hidden'),'Knowledge uses its own collection nav');
  assert.ok(element('knowledge-collection-nav').innerHTML.length>0);
  const selected=subjects.filter(s=>route==='curriculum'?['mastery','world'].includes(s.knowledgeLayer):route==='nonfiction'?['great-nonfiction','recent-nonfiction','foundational-108'].includes(s.knowledgeLayer):routeByLayer[s.knowledgeLayer]===route);
  const ids=directoryIds();
  assert.deepEqual([...ids].sort(),selected.map(s=>s.id).sort(),`All subjects in the directory: ${route}`);
  const groups=new Set(selected.map(s=>`${s.knowledgeLayer}/${s.knowledgeDomain||s.cluster}`));
  for(const group of groups){
    const groupIds=selected.filter(s=>`${s.knowledgeLayer}/${s.knowledgeDomain||s.cluster}`===group).map(s=>s.id);
    assert.deepEqual(ids.filter(id=>groupIds.includes(id)),groupIds,`Original ordering inside ${group}`);
  }
}

for(const subject of subjects){
  const route=routeByLayer[subject.knowledgeLayer];
  go(route,subject.id);
  assert.equal(run('STATE.selectedSubjectId'),subject.id);
  assert.equal(run('STATE.knowledgeMobileView'),'subject');
  assert.equal(window.location.hash,`#knowledge/${route}/${subject.id}`);
  assert.ok(panel.innerHTML.includes(escape(subject.subject)),`Selected subject heading: ${subject.id}`);
  assert.ok(directoryIds().includes(subject.id),`Directory includes selected subject: ${subject.id}`);
  if(['world','mastery'].includes(subject.knowledgeLayer))assert.deepEqual(bookNumbers(),numbersFor(subject),`Original placement numbers: ${subject.id}`);
  assert.deepEqual(titleList(),visibleBooks(subject),`All books in original reading order: ${subject.id}`);
  for(const book of subject.books){
    assert.ok(panel.innerHTML.includes(escape(book.author)),`${book.workId}: author`);
    if(book.why)assert.ok(panel.innerHTML.includes(escape(book.why)),`${book.workId}: recommendation`);
    if(book.bridge)assert.ok(panel.innerHTML.includes(escape(book.bridge)),`${book.workId}: bridge`);
    for(const field of ['sourceUrl','recognition','translator','disambiguationNote'])if(book[field])assert.ok(panel.innerHTML.includes(escape(book[field])),`${book.workId}: ${field}`);
    if(book.knowledgeLayer==='foundational-108')for(const field of ['slotLabel','editionDate','cost','why','limitations','alexandriaStatus','sourceUrl']){
      assert.ok(panel.innerHTML.includes(escape(book[field])),`${book.sourceWorkId}: ${field}`);
    }
  }
}

// Grouped directory domain navigation and the mobile browse action preserve context.
go('foundational-108');
const domain=atlas[0].knowledgeDomain||atlas[0].cluster;
run(`filterKnowledgeDomain(${JSON.stringify(domain)})`);
assert.deepEqual(directoryIds(),atlas.filter(s=>(s.knowledgeDomain||s.cluster)===domain).map(s=>s.id));
run("filterKnowledgeDomain('ALL')");
assert.equal(directoryIds().length,64);
select(atlas[0].id);
const subjectHash=window.location.hash;
run('browseKnowledgeSubjects()');
assert.equal(run('STATE.knowledgeMobileView'),'browse');
assert.equal(window.location.hash,'#knowledge/foundational-108');
assert.equal(run('STATE.selectedSubjectId'),'');
history.back();
assert.equal(window.location.hash,subjectHash);
assert.equal(run('STATE.selectedSubjectId'),atlas[0].id);
assert.equal(run('STATE.knowledgeMobileView'),'subject');

// Check Explore ordering and matching book positions.
for(const subject of explore){
  go('core',subject.id);
  for(const [index,book] of subject.books.entries()){
    setQuery(book.title);
    assert.ok(matchingTitles().includes(escape(book.title)),`Explore search for ${book.title}`);
    select(subject.id);
    const displayed=titleList();
    assert.ok(displayed.includes(escape(book.title)),`Open matching subject for ${book.title}`);
    assert.equal(bookNumbers()[displayed.indexOf(escape(book.title))],numbersFor(subject)[index],`Filtered book keeps its original number: ${book.title}`);
    setQuery('');
  }
}
// Keep both cards in each Atlas pair even if search terms match one recommendation.
for(const subject of atlas){
  go('foundational-108',subject.id);
  for(const book of subject.books){
    setQuery(book.title);
    assert.ok(visibleBooks(subject).every(title=>matchingTitles().includes(title)),`Atlas search retains both recommendations: ${book.title}`);
    select(subject.id);
    assert.deepEqual(titleList(),visibleBooks(subject),`Open matching Atlas subject: ${book.title}`);
    setQuery('');
  }
}

// Mastery filters show only the selected stage, preserving source positions/order.
const mastery=masters[0];
go('deep',mastery.id);
for(const stage of new Set(mastery.books.map(b=>b.stage))){
  stages.value=stage;
  run('renderKnowledge()');
  const filtered=mastery.books.filter(b=>b.stage===stage);
  assert.deepEqual(titleList(),filtered.map(b=>escape(b.title)),`Stage ${stage}`);
  assert.deepEqual(bookNumbers(),numbersFor(mastery,filtered),`Stage ${stage}: preserve original placement numbers`);
}
stages.value='ALL';run('renderKnowledge()');

// Verify search scopes and without-match state.
go('core');
const atlasSearch=atlas[0].books[0].title;
setQuery(atlasSearch);
assert.equal(matchingTitles().length,0,'Atlas-only title should not be returned by collection-only search');
run("updateKnowledgeSearchScope('all')");
assert.ok(matchingTitles().includes(escape(atlasSearch)),'All Knowledge search reaches the Atlas');
assert.equal(scope.value,'all');
assert.equal(element('knowledge-clear-search').hidden,false);
setQuery('The Polymath: A Cultural History');
assert.match(panel.innerHTML,/Start Here · Polymath Curriculum/,'All Knowledge search includes the curriculum orientation read');
assert.match(panel.innerHTML,/thepolymathaculturalhistoryfromleonardodavincitosusansontag__peterburke/);
setQuery('__no_matching_knowledge_book__');
assert.equal(matchingTitles().length,0,'No match clears previous results');
assert.equal(directoryIds().length,0,'No match clears directory');
assert.match(panel.innerHTML,/No books or subjects matched/);
setQuery('');
assert.equal(element('knowledge-clear-search').hidden,true);
run("updateKnowledgeSearchScope('collection')");

// Explicit collection and old subject-only links continue to resolve.
for(const subject of [masters[0],explore[0],atlas[0],subjects.find(s=>s.knowledgeLayer==='great-nonfiction'),subjects.find(s=>s.knowledgeLayer==='recent-nonfiction')]){
  for(const hash of [`#knowledge/${routeByLayer[subject.knowledgeLayer]}/${subject.id}`,`#knowledge/${subject.id}`,`#knowledge/all/${subject.id}`]){
    routeHash(hash);
    assert.equal(run('STATE.selectedSubjectId'),subject.id);
    assert.equal(run('STATE.routeSub'),routeByLayer[subject.knowledgeLayer]);
    assert.deepEqual(titleList(),visibleBooks(subject),hash);
  }
}

// Browser Back/Forward must retain the selected collection, subject, search and scroll state.
const atlasSubject=atlas[0];
go('foundational-108',atlasSubject.id);
setQuery(atlasSubject.books[0].title);
window.scrollY=240;directory.scrollTop=100;
const origin=window.location.hash;
go('great');
history.back();
assert.equal(run('STATE.selectedSubjectId'),atlasSubject.id);
assert.equal(window.location.hash,origin);
assert.equal(search.value,atlasSubject.books[0].title);
assert.equal(window.scrollY,240);
assert.equal(directory.scrollTop,100);
history.forward();
assert.equal(run('STATE.routeSub'),'great');
history.back();
assert.equal(run('STATE.selectedSubjectId'),atlasSubject.id);

// Independent browser-history entries for the same subject retain distinct search contexts.
go('foundational-108');
setQuery('code');
select(atlasSubject.id);
window.scrollY=160;
directory.scrollTop=40;
go('foundational-108');
setQuery('coding');
select(atlasSubject.id);
window.scrollY=280;
directory.scrollTop=90;
history.back();
assert.equal(run('STATE.selectedSubjectId'),'');
assert.equal(search.value,'coding');
history.back();
assert.equal(run('STATE.selectedSubjectId'),atlasSubject.id);
assert.equal(search.value,'code','Earlier history entry retains its original query');
assert.equal(window.scrollY,160);
assert.equal(directory.scrollTop,40);
history.forward();
history.forward();
assert.equal(search.value,'coding','Later history entry retains its own query');
assert.equal(window.scrollY,280);
assert.equal(directory.scrollTop,90);
setQuery('');

// Opening and closing a book restores its context and retains a canonical shared reading record.
const recurring=atlas.flatMap(s=>s.books.map(b=>[s,b])).find(([s,b])=>b.collections?.some(c=>c.knowledgeLayer==='mastery') && b.collections?.some(c=>c.knowledgeLayer==='foundational-108'));
assert.ok(recurring,'Need at least one shared Mastery/Atlas book');
const [sharedSubject,sharedBook]=recurring;
go('foundational-108',sharedSubject.id);
setQuery(sharedBook.title);select(sharedSubject.id);
window.scrollY=240;directory.scrollTop=100;search.focus();
const originHash=window.location.hash;
run(`openBookStudio(${JSON.stringify(sharedBook.workId)})`);
assert.equal(run('STATE.activeStudioWorkId'),sharedBook.workId);
assert.equal(run('STATE.activeSynthesisMode'),'nonfiction');
assert.equal(element('studio-book-title').textContent,sharedBook.title);
assert.ok(element('studio-origin-context').textContent.includes(sharedSubject.subject));
assert.ok(element('stab-panel-overview').innerHTML.includes(escape(sharedBook.why)));
assert.ok(element('stab-panel-edition').innerHTML.includes(escape(sharedBook.editionDate)));
assert.equal(window.location.hash,`#book/${sharedBook.workId}`);
run(`quickToggleWantToRead(${JSON.stringify(sharedBook.workId)})`);
assert.equal(run(`STATE.userLibrary[${JSON.stringify(sharedBook.workId)}].status`),'Want to Read');
element('studio-note-text').value='Preserved note for the shared work.';
element('studio-note-type').value='Core Insight';
element('studio-note-mode').value='Paraphrase';
run('saveStudioNote()');
element('studio-sum-thesis').value='Preserved personal synthesis.';
run('autoSaveStudioSummary()');
run('closeBookStudio()');
assert.equal(run('STATE.activeStudioWorkId'),null);
assert.equal(window.location.hash,originHash);
assert.equal(search.value,sharedBook.title);
assert.equal(window.scrollY,240);
assert.equal(directory.scrollTop,100);
assert.equal(document.activeElement,search,'Studio close restores focus');
history.forward();
assert.equal(run('STATE.activeStudioWorkId'),sharedBook.workId);
assert.equal(run('STATE.activeSynthesisMode'),'nonfiction');
history.back();
assert.equal(run('STATE.activeStudioWorkId'),null);
assert.equal(window.location.hash,originHash);
const sharedMaster=masters.find(s=>s.books.some(b=>b.workId===sharedBook.workId));
assert.ok(sharedMaster);
go('deep',sharedMaster.id);
run(`openBookStudio(${JSON.stringify(sharedBook.workId)})`);
assert.equal(run('STATE.activeSynthesisMode'),'curriculum');
const masteryPlacement=sharedMaster.books.find(b=>b.workId===sharedBook.workId);
assert.ok(element('studio-origin-context').textContent.includes(sharedMaster.subject));
assert.ok(element('stab-panel-overview').innerHTML.includes(escape(masteryPlacement.why)));
assert.equal(run(`STATE.userLibrary[${JSON.stringify(sharedBook.workId)}].status`),'Want to Read');
assert.match(element('studio-notes-list').innerHTML,/Preserved note for the shared work/);
assert.equal(element('studio-sum-thesis').value,'Preserved personal synthesis.');
run('closeBookStudio()');

// Cross-collection search passes the selected placement, so one shared work retains its context-specific prompts.
go('curriculum');
run("updateKnowledgeSearchScope('all')");setQuery(sharedBook.title);
const searchHash=window.location.hash;
run(`openBookStudio(${JSON.stringify(sharedBook.workId)},true,'overview',{subjectId:${JSON.stringify(sharedSubject.id)},collection:'foundational-108'})`);
assert.equal(run('STATE.activeSynthesisMode'),'nonfiction');
run('closeBookStudio()');
assert.equal(window.location.hash,searchHash);
assert.equal(search.value,sharedBook.title);
assert.equal(scope.value,'all');
setQuery('');run("updateKnowledgeSearchScope('collection')");
const persisted=JSON.parse(storage.get('alexandria_polymath_atlas_v1'));
assert.equal(persisted.userLibrary[sharedBook.workId].status,'Want to Read');
assert.equal(persisted.userLibrary[sharedBook.workId].notes[0].text,'Preserved note for the shared work.');
assert.equal(persisted.userLibrary[sharedBook.workId].summary.thesis,'Preserved personal synthesis.');
assert.equal(run('JSON.stringify(DATA)'),before,'Render and reading actions must not mutate catalogue');
const reload=createHarness(fs.readFileSync(process.argv[2]||'index.html','utf8'));
reload.storage.set('alexandria_polymath_atlas_v1',JSON.stringify(persisted));
reload.run('loadPersistedState()');
assert.equal(reload.run(`STATE.userLibrary[${JSON.stringify(sharedBook.workId)}].notes[0].text`),'Preserved note for the shared work.');
reload.history.replaceState(null,'',`#book/${sharedBook.workId}`);
reload.run('handleHashRoute()');
assert.equal(reload.run('STATE.activeStudioWorkId'),sharedBook.workId,'Direct book link opens the existing canonical work');
assert.match(reload.elements.get('studio-notes-list').innerHTML,/Preserved note for the shared work/);
reload.run('closeBookStudio()');
assert.equal(reload.window.location.hash,'#discover','Closing a standalone book link returns to Discover');
assert.equal(reload.run('STATE.activeStudioWorkId'),null);
// Community evidence is a separate, offline-safe pilot matched to the canonical Atlas work.
const feedback=JSON.parse(fs.readFileSync('data/reader-feedback-pilot-2026-12.json','utf8'));
assert.deepEqual(JSON.parse(run('JSON.stringify(READER_FEEDBACK_PILOT_2026)')),feedback,'Embedded reader feedback must equal its versioned source');
const observations=feedback.works.flatMap(record=>record.hackerNews||[]);
assert.equal(feedback.works.filter(record=>record.hackerNews?.length).length,12);
assert.equal(feedback.works.filter(record=>record.openLibrary).length,10);
assert.equal(feedback.works.length,14);
assert.equal(observations.length,24);
assert.equal(new Set(observations.map(observation=>observation.url)).size,24,'Do not count a comment more than once');
assert.deepEqual(new Set(observations.map(observation=>observation.stance)),new Set(['positive','mixed','critical']));
assert.equal(new Set(feedback.works.map(record=>record.workId)).size,feedback.works.length);
for(const record of feedback.works){
  assert.ok(run(`WORK_BY_ID.has(${JSON.stringify(record.workId)})`),'Feedback must resolve to an active canonical work');
  if(record.goodreadsUrl)assert.match(record.goodreadsUrl,/^https:\/\/www\.goodreads\.com\/book\/show\/\d+/);
  if(record.openLibrary){
    assert.ok(record.openLibrary.rating>0&&record.openLibrary.rating<=5&&Number.isInteger(record.openLibrary.count)&&record.openLibrary.count>0);
    assert.match(record.openLibrary.sourceUrl,/^https:\/\/openlibrary\.org\/works\/OL\d+W/);
  }
  for(const observation of record.hackerNews||[]){
    assert.match(observation.url,/^https:\/\/news\.ycombinator\.com\/item\?id=\d+$/);
    assert.match(observation.date,/^\d{4}-\d{2}-\d{2}$/);
    assert.ok(observation.summary&&observation.editionScope);
  }
}
go('foundational-108');setQuery('');run("filterKnowledgeDomain('ALL')");
assert.match(panel.innerHTML,/Reader feedback pilot/);
for(const record of feedback.works.filter(record=>record.hackerNews?.length||record.openLibrary)){
  const subject=atlas.find(s=>s.books.some(b=>b.workId===record.workId));
  assert.ok(subject,'Pilot evidence must be visible in the Foundational Atlas');
  go('foundational-108',subject.id);
  assert.ok(panel.innerHTML.includes(`feedback-${record.workId}`));
  run(`openBookStudio(${JSON.stringify(record.workId)},true,'community',{subjectId:${JSON.stringify(subject.id)}})`);
  assert.equal(run('STATE.activeStudioTab'),'community');
  assert.equal(element('stab-panel-community').classList.contains('hidden'),false);
  const readerPanel=element('stab-panel-community').innerHTML;
  if(record.goodreadsUrl)assert.ok(readerPanel.includes(escape(record.goodreadsUrl)));
  if(record.openLibrary){
    assert.ok(readerPanel.includes(Number(record.openLibrary.rating).toFixed(2)));
    assert.ok(readerPanel.includes(Number(record.openLibrary.count).toLocaleString()));
    assert.ok(readerPanel.includes(escape(record.openLibrary.sourceUrl)));
    assert.match(readerPanel,/Check current rating/);
  }else assert.ok(!readerPanel.includes('Open Library community rating'),'No rating for unmatched works');
  for(const observation of record.hackerNews||[]){
    assert.ok(readerPanel.includes(escape(observation.summary)));
    assert.ok(readerPanel.includes(escape(observation.url)));
    assert.ok(readerPanel.includes(observation.date));
    assert.ok(readerPanel.includes(escape(observation.editionScope)));
  }
  assert.match(readerPanel,/https:\/\/www\.reddit\.com\/r\/suggestmeabook\/search/);
  assert.match(readerPanel,/https:\/\/hn\.algolia\.com\/\?/);
  run('closeBookStudio()');
  assert.equal(window.location.hash,`#knowledge/foundational-108/${subject.id}`);
}
const unmatched=atlas.flatMap(s=>s.books).find(book=>!feedback.works.some(record=>record.workId===book.workId));
assert.ok(unmatched);
run(`openBookStudio(${JSON.stringify(unmatched.workId)},true,'community')`);
assert.match(element('stab-panel-community').innerHTML,/yet to be reviewed/);
assert.match(element('stab-panel-community').innerHTML,/https:\/\/www\.goodreads\.com\/search\?q=/);
assert.ok(!element('stab-panel-community').innerHTML.includes('Open Library community rating'));
run('closeBookStudio()');

// Every canonical work has live lookup controls and original-service discovery links.
const allReaderPanels=JSON.parse(run('JSON.stringify([...WORK_BY_ID.values()].map(book=>({id:book.workId,panel:renderReaderFeedbackPanel(book),card:renderReaderFeedbackCard(book)})))'));
assert.equal(allReaderPanels.length,2812);
for(const {id,panel:readerPanel,card} of allReaderPanels){
  assert.match(readerPanel,/Check current rating|Find current ratings/,id);
  assert.match(readerPanel,/Find discussion links/,id);
  assert.match(readerPanel,/https:\/\/www\.goodreads\.com\//,id);
  assert.match(readerPanel,/https:\/\/www\.reddit\.com\/r\/suggestmeabook\/search/,id);
  assert.match(card,/Reader feedback|Find reader feedback/,id);
}
const lookupIdentity={mainTitle:'Pride and Prejudice',author:'Jane Austen',lastName:'Austen'};
const libraryHits=[
  {key:'/works/OL123W',title:'Pride and Prejudice',author_name:['Jane Austen'],ratings_average:4.25,ratings_count:1200},
  {key:'/works/OL124W',title:'Pride and Prejudice',author_name:['Another Author'],ratings_average:4.9,ratings_count:10},
  {key:'/works/OL125W',title:'Pride and Prejudice: Illustrated',author_name:['Jane Austen'],ratings_average:9,ratings_count:3},
  {key:'/works/OL126W',title:'Pride and Prejudice',author_name:['Jane Austen'],ratings_count:0},
  {key:'/works/OL123W',title:'Pride and Prejudice',author_name:['Jane Austen']},
  {key:'https://invalid.example',title:'Pride and Prejudice',author_name:['Jane Austen']}
];
const libraryCandidates=JSON.parse(run(`JSON.stringify(readerLibraryCandidates(${JSON.stringify(libraryHits)},${JSON.stringify(lookupIdentity)}))`));
assert.equal(libraryCandidates.length,4);
assert.equal(libraryCandidates[0].matched,true);
assert.deepEqual(libraryCandidates[0].rating,{count:1200,average:4.25});
assert.equal(libraryCandidates[1].matched,false);
assert.equal(libraryCandidates[2].rating,null,'Out-of-range source ratings must never be shown');
assert.equal(libraryCandidates[3].rating.count,0,'Zero ratings must not be rendered as a score');
const hnIdentity={mainTitle:'Influence',author:'Robert B. Cialdini',lastName:'Cialdini'};
const hnHits=[
  {objectID:'111',story_id:100,story_title:'Books to read',comment_text:'I recommend <i>Influence</i> by Cialdini.',created_at:'2026-01-04T00:00:00Z'},
  {objectID:'112',story_id:100,story_title:'Books to read',comment_text:'Influence by Cialdini was interesting.'},
  {objectID:'113',story_id:101,story_title:'Influence of money',comment_text:'The influence of money in politics.'},
  {objectID:'114',story_id:102,story_title:'Reading notes',comment_text:'I read Influence by Cialdini last week.'},
  {objectID:'unsafe',story_id:103,comment_text:'I recommend Influence by Cialdini.'}
];
const hnCandidates=JSON.parse(run(`JSON.stringify(readerHnCandidates(${JSON.stringify(hnHits)},${JSON.stringify(hnIdentity)}))`));
assert.deepEqual(hnCandidates.map(hit=>({id:hit.id,possibleRecommendation:hit.possibleRecommendation})),[{id:'111',possibleRecommendation:true},{id:'114',possibleRecommendation:false}]);
assert.equal(hnCandidates[0].date,'2026-01-04');
assert.ok(hnCandidates.every(hit=>!('comment_text' in hit)), 'Search results retain links and metadata only');

// The expanded Influence recommendation and the original edition share reader evidence and existing notes.
const influenceAlias='influencethepsychologyofpersuasion__robertbcialdini';
const influenceId='influence__robertbcialdini';
assert.equal(run(`WORK_ID_ALIASES.get(${JSON.stringify(influenceAlias)})`),influenceId);
assert.ok(atlas.find(s=>s.id==='f54-negotiation-persuasion').books.some(b=>b.workId===influenceId&&b.title.includes('New and Expanded')));
const aliasReload=createHarness(fs.readFileSync(process.argv[2]||'index.html','utf8'));
aliasReload.storage.set('alexandria_polymath_atlas_v1',JSON.stringify({userLibrary:{[influenceAlias]:{
  workId:influenceAlias,title:'Influence, New and Expanded',author:'Robert B. Cialdini',status:'Reading',rating:4,notes:[{id:'legacy-influence',type:'Core Insight',mode:'Paraphrase',text:'Preserve this edition note.'}],summary:{thesis:'Shared insight.',takeaways:'',reflection:'',updatedAt:'2026-12-22'}
}},customBooks:[]}));
aliasReload.run('loadPersistedState()');
assert.equal(aliasReload.run(`STATE.userLibrary[${JSON.stringify(influenceAlias)}]`),undefined);
assert.equal(aliasReload.run(`STATE.userLibrary[${JSON.stringify(influenceId)}].notes[0].text`),'Preserve this edition note.');
aliasReload.history.replaceState(null,'',`#book/${influenceAlias}`);
aliasReload.run('handleHashRoute()');
assert.equal(aliasReload.run('STATE.activeStudioWorkId'),influenceId,'Legacy book links resolve after edition merge');
assert.match(aliasReload.elements.get('stab-panel-community').innerHTML,/Earlier edition/);
assert.equal(run('JSON.stringify(DATA)'),before,'Feedback rendering must leave catalogue metadata unchanged');
console.log('PASS: all 107 Knowledge subjects; reading order, metadata, routes, search, stage filters, Studio context, notes, synthesis, community evidence and canonical reading state preserved');
