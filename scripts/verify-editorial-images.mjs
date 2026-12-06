import assert from 'node:assert/strict';
import {guide} from '../src/components/field-guide.mjs';
import {imageManifest} from '../src/content/editorial-images.mjs';
export async function verifyEditorialImages(browser,origin){
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 let cards=0,heroes=0;
 // All current illustrated placements, plus a review collection exercising every essay.
 for(const route of ['/','/writing/','/writing/if-luck-is-structural/','/work/china.html','/review/images/','/about/','/work/loblaw.html','/work/walmart.html','/work/canadian-tire.html']){
  await page.goto(origin+route);
  const links=await page.locator('a.essay-image,a.guide-feature-image').evaluateAll(as=>as.map(a=>({href:a.getAttribute('href'),slug:a.querySelector('img').dataset.essayImage,label:a.getAttribute('aria-label')})));
  for(const link of links){
   assert.equal(link.href,guide.essays.find(e=>e.slug===link.slug).path);assert.ok(link.label.startsWith('Read '));
   const anchor=page.locator(`a.essay-image[href="${link.href}"],a.guide-feature-image[href="${link.href}"]`);
   assert.equal(await anchor.count(),1);
   const group=anchor.locator('..');
   const targets=await group.locator('h3 a,h2 a,a.text-link').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
   assert.deepEqual(targets,[link.href,link.href]);
   assert.equal(await anchor.locator('a').count(),0);
   await anchor.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
   assert.ok(await anchor.evaluate(a=>a===document.activeElement&&a.matches(':focus-visible')&&parseFloat(getComputedStyle(a).outlineWidth)>0));
   await page.keyboard.press('Enter');await page.waitForURL(origin+link.href);
   assert.equal(await page.locator(`.essay-hero-image img[data-essay-image="${link.slug}"],.legacy-essay-hero img[data-essay-image="${link.slug}"]`).count(),1);
   await page.goto(origin+route);
   await page.locator(`a.essay-image[href="${link.href}"],a.guide-feature-image[href="${link.href}"]`).click();
   await page.waitForURL(origin+link.href);await page.goto(origin+route);cards++;
  }
 }
 for(const selection of imageManifest.selections){
  for(const width of [390,1440]){
   await page.setViewportSize({width,height:844});await page.goto(origin+guide.essays.find(e=>e.slug===selection.essay).path);
   const hero=page.locator(`img[data-essay-image="${selection.essay}"]`).first();
   await hero.evaluate(i=>i.decode());
   const state=await hero.evaluate(i=>({src:i.getAttribute('src'),current:new URL(i.currentSrc).pathname,srcset:i.srcset,sizes:i.sizes,alt:i.alt,width:Number(i.getAttribute('width')),height:Number(i.getAttribute('height')),loading:i.loading,priority:i.fetchPriority,objectFit:getComputedStyle(i).objectFit,ratio:i.getBoundingClientRect().width/i.getBoundingClientRect().height}));
   assert.ok(selection.derivatives.some(d=>'/'+d.asset===state.current),state.current);
   assert.ok(state.srcset&&state.sizes&&state.alt);assert.equal(state.loading,'eager');assert.equal(state.priority,'high');
   assert.ok(Math.abs(state.ratio-selection.originalWidth/selection.originalHeight)<.015);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   heroes++;
  }
 }
 const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,reducedMotion:'reduce'});
 await mobile.goto(origin+'/');const card=mobile.locator('a.essay-image').first();
 await card.scrollIntoViewIfNeeded();await card.locator('img').evaluate(i=>i.decode());
 assert.equal(await card.locator('img').getAttribute('loading'),'lazy');
 assert.equal(await card.locator('img').evaluate(i=>getComputedStyle(i).objectFit),'contain');
 assert.equal(await card.locator('img').evaluate(i=>getComputedStyle(i).transitionDuration),'0s');
 const current=await card.locator('img').evaluate(i=>new URL(i.currentSrc).pathname);
 assert.ok(current.endsWith('-480.webp'),current);
 await mobile.close();await page.close();
 return {illustratedCardPointerAndKeyboardNavigations:cards,heroViewportChecks:heroes,allCardHeroAssociations:true,mobile480pxDelivery:true,reducedMotion:true};
}
