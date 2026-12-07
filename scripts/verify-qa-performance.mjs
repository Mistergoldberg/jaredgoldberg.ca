import {launchReviewBrowser} from './review-browser.mjs';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.env.PREVIEW_URL;assert.equal(origin,'https://qa.jaredgoldberg.ca');
const browser=await launchReviewBrowser(),results=[];
try{
 for(const path of ['/','/writing/','/writing/if-luck-is-structural/','/contact/','/photography/']){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  const page=await context.newPage(),cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular4g'});await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.addInitScript(()=>{window.measurements={lcp:0,cls:0};new PerformanceObserver(l=>{for(const e of l.getEntries())window.measurements.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.measurements.cls+=e.value;}).observe({type:'layout-shift',buffered:true});});
  await page.goto(origin+path,{waitUntil:'networkidle',timeout:90000});await page.evaluate(()=>document.fonts.ready);
  const metrics=await page.evaluate(()=>({...window.measurements,domContentLoadedMs:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,transferredBytes:performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0)}));results.push({path,...metrics});await context.close();
 }
 await writeFile('docs/release/evidence/03b/performance.json',JSON.stringify({conditions:'Chrome, 390x844, fresh context/cache disabled, CPU 4x slowdown, 150ms latency, 1.6Mbps down/750Kbps up; external resources blocked, Basic Auth; one lab run per page, not field or physical-device evidence. INP unmeasured.',results},null,2)+'\n');console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
