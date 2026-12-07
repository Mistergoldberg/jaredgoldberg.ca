import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const results=[],screenshots=process.env.REVIEW_PHASE?`docs/screenshots/phase-${process.env.REVIEW_PHASE.replace(/^0/,'')}`:'docs/screenshots/phase-3a';await mkdir(screenshots,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 for(const [environment,port] of [['staging',4174],['production',4175]]){
  const origin=`http://127.0.0.1:${port}`;
  const context=await browser.newContext();const external=[];await context.route('https://**',route=>{external.push(route.request().url());return route.abort();});
  const page=await context.newPage(),errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)missing.push(r.url());});
  const manifest=JSON.parse(await readFile(`out/${environment}/artifact-manifest.json`,'utf8'));
  for(const f of manifest.files.filter(f=>f.path.endsWith('.html'))){
   const path='/'+f.path.replace(/index\.html$/,'');const response=await page.goto(origin+path);assert.equal(response.status(),200,path);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://jaredgoldberg.ca'+path);
   assert.equal(await page.evaluate(()=>typeof window.gtag),'undefined',path);
  }
  for(const width of [390,834,1440]){
   await page.setViewportSize({width,height:1000});await page.goto(origin+'/contact/#dm');await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.locator('form').count(),0);const booking=page.getByRole('link',{name:'Book a call',exact:true});assert.equal(await booking.getAttribute('href'),'https://calendly.com/me-mistergoldberg/30min');
   await booking.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');assert.ok(await booking.evaluate(e=>e.matches(':focus-visible')));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.screenshot({path:`${screenshots}/${environment}-contact-${width}.png`,fullPage:true});
  }
  await page.goto(origin+'/writing/#section-2');assert.ok(await page.locator('#arc-1').evaluate(e=>e.open));
  await page.goto(origin+'/writing/#section-7');await page.waitForURL(origin+'/writing/foreword/#section-7');assert.ok(await page.locator('#section-7').isVisible());
  await page.goto(origin+'/photography/');await page.locator('[data-hero-next]').click();assert.ok(await page.locator('.project-slide.is-active').count());
  await page.goto(origin+'/');await page.evaluate(()=>document.fonts.ready);
  const performance=await page.evaluate(()=>({resources:performance.getEntriesByType('resource').length,localTransferredBytes:performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0),domContentLoadedMs:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd}));
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);assert.ok(!external.some(u=>/google-analytics|googletagmanager|cloudflareinsights/.test(u)));
  for(const path of ['/review/images/','/docs/release/PRODUCTION-BASELINE.md','/preview.json','/landing-prototype.html','/.env','/artifact-manifest.json'])assert.equal((await page.request.get(origin+path)).status(),404,path);
  assert.equal((await page.request.post(origin+'/contact/',{data:'synthetic'})).status(),405);
  results.push({environment,htmlPages:41,contactWidths:[390,834,1440],canonicalAndNoAnalytics:true,legacyFragments:true,galleryRuntime:true,privatePathsBlocked:true,nonGetRejected:true,errors,missing,blockedExternalOrigins:[...new Set(external.map(u=>new URL(u).origin))],performance,performanceScope:'Unthrottled localhost smoke measurement, not field/Core Web Vitals evidence.'});await context.close();
 }
 await writeFile(process.env.REVIEW_PHASE?`docs/release/evidence/${process.env.REVIEW_PHASE}-release-browser.json`:'docs/release/evidence/release-browser.json',JSON.stringify(results,null,2)+'\n');console.log('Release browser checks passed in staging and production.');
}finally{await browser.close();}
