import {launchReviewBrowser} from './review-browser.mjs';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await launchReviewBrowser(),origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173',results=[];
try{
 for(const [width,height,dpr]of [[390,844,1],[390,844,3],[1920,1080,2]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,reducedMotion:'reduce'}),page=await context.newPage();
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1600000/8,uploadThroughput:750000/8});
  await page.goto(origin+'/photography/');await page.locator('.project-slide.is-active img').evaluate(i=>i.decode());await page.waitForLoadState('networkidle');
  const entry=await page.evaluate(()=>({resources:performance.getEntriesByType('resource').filter(x=>/photography\/dist\//.test(x.name)).map(x=>({url:new URL(x.name).pathname,bytes:x.transferSize,durationMs:x.duration})),active:document.querySelector('.project-slide.is-active img').currentSrc,preview:document.querySelector('[data-hero-preview-image]').currentSrc,hydratedSlides:document.querySelectorAll('[data-photo-picture]').length}));
  const slides=new Set(entry.resources.map(r=>r.url.match(/image-(\d+)-/)[1]));assert.ok(slides.size<=3,JSON.stringify(entry));assert.ok(entry.hydratedSlides<=3);
  if(dpr===1)assert.ok(!entry.active.includes('-1440.'),'Low-density mobile should avoid largest portrait.');
  const old=await page.locator('.project-slide.is-active').getAttribute('data-slide-id'),start=Date.now();await page.locator('[data-hero-next]').click();await page.waitForFunction(x=>document.querySelector('.project-slide.is-active').dataset.slideId!==x,old);assert.ok(await page.locator('.project-slide.is-active img').evaluate(i=>i.currentSrc===i.dataset.decodedSource));
  results.push({width,height,dpr,...entry,uniqueInitialSlides:slides.size,totalImageTransferBytes:entry.resources.reduce((a,r)=>a+r.bytes,0),nextClickToDecodedActiveMs:Date.now()-start});await context.close();
 }
 await writeFile('docs/release/evidence/03c/photography-network.json',JSON.stringify({origin,conditions:'Chrome; fresh context; cache disabled; reduced motion; 150ms latency; 1.6Mbps down; no CPU throttle; single lab samples, not physical-device/field metrics.',results},null,2)+'\n');console.log('Bounded image loading and decoded transitions passed under network throttling.');
}finally{await browser.close();}
