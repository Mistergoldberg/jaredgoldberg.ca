import {chromium} from 'playwright';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {extractEssay} from '../src/components/essay.mjs';
import {guide} from '../src/components/field-guide.mjs';
import {imageManifest} from '../src/content/editorial-images.mjs';
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173';
const migration=JSON.parse(await readFile('src/content/essay-migration.json','utf8'));
const batch=process.env.ESSAY_BATCH||'01-representative';
const slugs=batch==='all'?migration.activeSlugs:migration.batches.find(b=>b.id===batch)?.slugs;
assert.ok(slugs?.length,'Unknown migration batch');
const phase=process.env.REVIEW_PHASE||'02a';
const screenshots=phase==='02a'?'docs/screenshots/phase-2a':`docs/screenshots/phase-${phase.replace(/^0/,'')}`;await mkdir(screenshots,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});const results=[],errors=[],externals=new Set();
try{
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
 for(const slug of slugs){
  assert.ok(migration.activeSlugs.includes(slug),'Inactive essay: '+slug);
  const entry=guide.essays.find(e=>e.slug===slug),essay=extractEssay(await readFile(entry.source,'utf8'));
  const association=imageManifest.selections.find(s=>s.essay===slug);
  for(const width of [390,1440]){
   await page.setViewportSize({width,height:width===390?844:1000});
   const response=await page.goto(origin+entry.path);assert.equal(response.status(),200);assert.match(response.headers()['x-robots-tag'],/noindex/);
   await page.evaluate(()=>document.fonts.ready);await page.locator('.essay-hero-image img').evaluate(i=>i.decode());
   const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,ids:[...document.querySelectorAll('[id]')].map(e=>e.id),h1:document.querySelectorAll('h1').length,bodyHeads:[...document.querySelectorAll('.essay-body h2,.essay-body h3')].map(h=>({level:Number(h.tagName.slice(1)),label:h.innerText.trim(),id:h.id||h.closest('section').id})),toc:[...document.querySelectorAll('.essay-aside nav a')].map(a=>({id:a.hash.slice(1),label:a.innerText.trim()})),hero:document.querySelector('.essay-hero-image img').dataset.essayImage,current:new URL(document.querySelector('.essay-hero-image img').currentSrc).pathname,cta:document.querySelector('#contact-title').textContent}));
   assert.equal(state.overflow,false,slug+' '+width);assert.equal(state.h1,1);assert.equal(new Set(state.ids).size,state.ids.length,slug+' duplicate IDs');assert.equal(state.hero,slug);assert.ok(association.derivatives.some(d=>'/'+d.asset===state.current));assert.equal(state.cta,'Have a problem to solve?');
   assert.deepEqual(state.toc,state.bodyHeads.map(h=>({id:h.id,label:h.label})),slug+' table of contents');
   assert.equal(state.toc.length,essay.headings.length);assert.equal(await page.locator('.essay-body .heading-symbol:visible').count(),0);
   for(const link of state.toc){assert.equal(await page.locator(`[id="${link.id}"]`).count(),1);}
   // Text enlargement, reading-column edges and keyboard skip/contents links.
   await page.evaluate(()=>document.documentElement.style.fontSize='200%');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,slug+' enlarged text');await page.evaluate(()=>document.documentElement.style.fontSize='');
   await page.evaluate(()=>{const col=document.querySelector('.essay-reading').getBoundingClientRect();for(const el of document.querySelectorAll('.essay-body p,.essay-body h2')){const r=el.getBoundingClientRect();if(Math.abs(r.left-col.left)>1||Math.abs(r.right-col.right)>1)throw new Error('Reading edges differ');}});
   const toc=page.locator('.essay-aside nav a');await toc.first().focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');assert.ok(await toc.first().evaluate(a=>a.matches(':focus-visible')&&parseFloat(getComputedStyle(a).outlineWidth)>0));await page.keyboard.press('Enter');assert.equal(new URL(page.url()).hash,'#'+state.toc[0].id);
   if(state.bodyHeads.some(h=>h.level===3)){const sub=page.locator('.essay-subsections a').first();const target=await sub.getAttribute('href');await sub.focus();await page.keyboard.press('Enter');assert.equal(new URL(page.url()).hash,target);}
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
   // Representative structures, plus a long plain-heading platform essay.
   if(migration.batches[0].slugs.includes(slug)||['the-money-club-as-a-deployable-education-system','medium-is-the-message','learning-labs-what-education-becomes-after-ai','maiden-voyage'].includes(slug)){
    const device=width===390?'mobile':'desktop';await page.screenshot({path:`${screenshots}/${slug}-${device}-top.png`});
    const selector=['medium-is-the-message','learning-labs-what-education-becomes-after-ai'].includes(slug)?'.essay-body ul':slug==='what-systems-literacy-looks-like-at-10'?'.essay-body h3':slug==='schools-built-for-a-different-economy'?'.essay-body cite':slug==='dignity-is-a-systems-output'?'.essay-body a[href^="https"]':'.essay-body h2';
    await page.locator(selector).first().evaluate(el=>scrollTo({top:scrollY+el.getBoundingClientRect().top-24,behavior:'instant'}));
    await page.screenshot({path:`${screenshots}/${slug}-${device}-reading.png`});
   }
  }
  // The source has no embedded media/footnotes. Preserve and resolve every existing link.
  await page.goto(origin+entry.path);
  for(const href of await page.locator('.essay-body a,.essay-continuation a,.essay-aside a,.essay-hero-series a').evaluateAll(as=>[...new Set(as.map(a=>a.href))])){
   const url=new URL(href);if(url.origin!==origin){externals.add(href);continue;}
   const response=await page.request.get(href);assert.equal(response.status(),200,slug+' '+href);
   if(url.hash)assert.ok((await response.text()).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`),href);
  }
  const continuation=await page.locator('.essay-continuation a').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
  assert.deepEqual(continuation,[...essay.continuation.matchAll(/href="([^"]+)"/g)].map(m=>m[1]));
  const series=page.locator('.essay-hero-series a');await series.click();await page.locator(`#${entry.arcId}[open]`).waitFor();
  results.push({slug,passed:true,widths:[390,1440],textEnlargement:'200%',headings:essay.headings.length,sourceMetadataAndContinuation:true,localLinks:true,keyboard:true,authoritativeHero:true});
 }
 assert.deepEqual(errors,[]);
 await writeFile(`docs/audit/essay-batch-${batch}-${phase}.json`,JSON.stringify({batch,results,browserErrors:errors,externalLinks:[...externals]},null,2)+'\n');
 console.log(JSON.stringify({batch,passed:results.length,externalLinks:[...externals],browserErrors:errors},null,2));
}finally{await browser.close();}
