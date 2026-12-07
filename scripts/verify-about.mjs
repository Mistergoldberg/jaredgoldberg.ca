import {launchReviewBrowser} from './review-browser.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173';
const screenshots=process.env.REVIEW_PHASE?`docs/screenshots/phase-${process.env.REVIEW_PHASE.replace(/^0/,'')}`:'docs/screenshots/phase-2b';await mkdir(screenshots,{recursive:true});
const browser=await launchReviewBrowser();const results=[];
try{
 for(const [device,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
  const page=await browser.newPage({viewport:{width,height}});await page.goto(origin+'/about/');
  await page.evaluate(async()=>{await document.fonts.ready;for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode()));});
  assert.equal(await page.locator('.site-nav [aria-current="page"]').textContent(),'About');
  const portrait=await page.locator('.about-portrait img').evaluate(i=>({width:i.width,height:i.height,alt:i.alt,loading:i.loading,priority:i.fetchPriority,current:i.currentSrc,srcset:i.srcset}));
  assert.equal(portrait.width,portrait.height);assert.ok(portrait.alt);assert.equal(portrait.priority,'high');assert.ok(portrait.srcset);
  await page.screenshot({path:`${screenshots}/about-${device}-top.png`});
  for(const [selector,name] of [['#china','china'],['#independent-practice','inquiry'],['#approach','method']]){
   await page.locator(selector).evaluate(el=>scrollTo({top:scrollY+el.getBoundingClientRect().top-24,behavior:'instant'}));
   await page.screenshot({path:`${screenshots}/about-${device}-${name}.png`});
  }
  for(const fragment of ['intro','adventure']){await page.goto(origin+'/about/#'+fragment);assert.ok(await page.locator('#'+fragment).isVisible());}
  const account=page.locator('.about-context-links a[href="/work/loblaw.html"]');await account.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');assert.ok(await account.evaluate(a=>a.matches(':focus-visible')&&parseFloat(getComputedStyle(a).outlineWidth)>0));await page.keyboard.press('Enter');await page.waitForURL(origin+'/work/loblaw.html');assert.equal(new URL(page.url()).pathname,'/work/loblaw.html');
  await page.goto(origin+'/about/');const pilot=page.locator('a[href="/projects/the-money-club/maiden-voyage/"]');await pilot.click();assert.equal(await page.locator('h1').textContent(),'The Money Club: Maiden Voyage');
  results.push({width,portraitComposition:true,legacyFragments:true,keyboardContextLinks:true,pilotLink:true});await page.close();
 }
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto(origin+'/about/');assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('.about-method li').count(),3);assert.equal(await page.locator('a.essay-image').count(),3);await context.close();
 await writeFile(`docs/audit/about-browser-${process.env.REVIEW_PHASE||'02b'}.json`,JSON.stringify({results,noJavaScript:true},null,2)+'\n');console.log('About focused checks passed.');
}finally{await browser.close();}
