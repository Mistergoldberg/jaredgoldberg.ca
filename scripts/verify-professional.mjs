import {launchReviewBrowser} from './review-browser.mjs';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {professional,extractProfessional} from '../src/components/professional.mjs';
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173';
const screenshots=process.env.REVIEW_PHASE?`docs/screenshots/phase-${process.env.REVIEW_PHASE.replace(/^0/,'')}`:'docs/screenshots/phase-2c';await mkdir(screenshots,{recursive:true});
const browser=await launchReviewBrowser();const results=[],errors=[];
try{
 for(const record of [professional.featured,...professional.accounts]){
  const source=extractProfessional(await readFile(record.source,'utf8'));
  for(const [device,width,height] of [['mobile',390,844],['tablet',834,1000],['desktop',1440,1000]]){
   const page=await browser.newPage({viewport:{width,height}});page.on('pageerror',e=>errors.push(e.message));
   const response=await page.goto(origin+record.path);assert.equal(response.status(),200);assert.match(response.headers()['x-robots-tag'],/noindex/);
   await page.evaluate(async()=>{await document.fonts.ready;for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode()));});
   assert.equal(await page.locator('.site-nav [aria-current]').innerText(),'Work');
   const ids=await page.locator('[id]').evaluateAll(xs=>xs.map(x=>x.id));assert.equal(ids.length,new Set(ids).size);
   for(const id of source.sectionIds)assert.ok(ids.includes(id),record.id+' '+id);
   assert.deepEqual(await page.locator('.case-section').evaluateAll(xs=>xs.map(x=>x.id)),source.sections.map(s=>s.id));
   assert.deepEqual(await page.locator('.case-index a').evaluateAll(xs=>xs.map(x=>x.hash.slice(1))),source.sections.map(s=>s.id));
   assert.equal(await page.locator('.case-navigation [aria-current="page"]').getAttribute('href'),record.path);
   assert.equal(await page.locator('#contact-title').innerText(),'Have a problem to solve?');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.evaluate(()=>document.documentElement.style.fontSize='200%');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,record.id+' enlarged '+width);await page.evaluate(()=>document.documentElement.style.fontSize='');
   await page.evaluate(()=>{for(const p of document.querySelectorAll('.case-prose p')){const a=p.getBoundingClientRect(),b=p.parentElement.getBoundingClientRect();if(Math.abs(a.left-b.left)>1||Math.abs(a.right-b.right)>1)throw new Error('Reading edges differ');}});
   await page.screenshot({path:`${screenshots}/${record.id}-${device}-top.png`});
   const emphasis=record.sections.find(s=>s.emphasis).id;
   for(const [id,label] of [[emphasis,'reading'],...(record.id==='canadian-tire'?[['challenge','objectives']]:[])]){
    await page.locator('#'+id).evaluate(el=>scrollTo({top:scrollY+el.getBoundingClientRect().top-24,behavior:'instant'}));
    await page.screenshot({path:`${screenshots}/${record.id}-${device}-${label}.png`});
   }
   for(const section of source.sections){
    const link=page.locator(`.case-index a[href="#${section.id}"]`);await link.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
    assert.ok(await link.evaluate(a=>a.matches(':focus-visible')&&parseFloat(getComputedStyle(a).outlineWidth)>0));
    await page.keyboard.press('Enter');assert.equal(new URL(page.url()).hash,'#'+section.id);
   }
   await page.goto(origin+record.path+'#adventure');assert.ok(await page.locator('#adventure').isVisible());
   if(source.continuation){
    await page.goto(origin+record.path+'#next');const next=page.locator('.case-next h2 a');assert.equal(await next.getAttribute('href'),source.continuation.href);await next.focus();await page.keyboard.press('Enter');await page.waitForURL(new URL(source.continuation.href,origin+record.path).href);
   }
   await page.goto(origin+record.path);
   for(const href of await page.locator('main a[href]').evaluateAll(as=>[...new Set(as.map(a=>a.href))])){
    const url=new URL(href);if(url.origin!==origin)continue;
    const r=await page.request.get(href);assert.equal(r.status(),200,href);if(url.hash)assert.ok((await r.text()).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`),href);
   }
   if(record.kind==='account'){
    assert.equal(await page.locator('.case-hero img').count(),0);
    const image=page.locator('.essay-image img');assert.equal(await image.count(),1);await image.scrollIntoViewIfNeeded();await image.evaluate(i=>i.decode());
    const state=await image.evaluate(i=>({essay:i.dataset.essayImage,alt:i.alt,width:i.getAttribute('width'),height:i.getAttribute('height'),srcset:i.srcset,sizes:i.sizes,fit:getComputedStyle(i).objectFit}));
    assert.equal(state.essay,record.relatedWriting[0]);assert.ok(state.alt&&state.width&&state.height&&state.srcset&&state.sizes);assert.equal(state.fit,'contain');
    await page.locator('.writing').evaluate(el=>scrollTo({top:scrollY+el.getBoundingClientRect().top-24,behavior:'instant'}));await page.screenshot({path:`${screenshots}/${record.id}-${device}-related.png`});
   }
   results.push({account:record.id,width,sections:source.sections.length,originalFragments:true,sourceContinuation:true,keyboard:true,textEnlargement:'200%',localLinks:true,imageLoading:true});await page.close();
  }
 }
 const context=await browser.newContext({javaScriptEnabled:false});
 for(const record of professional.accounts){const page=await context.newPage();await page.goto(origin+record.path);assert.equal(await page.locator('.case-section').count(),record.sections.length);assert.equal(await page.locator('.essay-image').count(),1);await page.close();}
 await context.close();assert.deepEqual(errors,[]);
 await writeFile(`docs/audit/professional-browser-${process.env.REVIEW_PHASE||'02c'}.json`,JSON.stringify({project:'JG-REDESIGN-02C',results,noJavaScript:true,browserErrors:errors},null,2)+'\n');console.log(`Passed ${results.length} professional viewport checks.`);
}finally{await browser.close();}
