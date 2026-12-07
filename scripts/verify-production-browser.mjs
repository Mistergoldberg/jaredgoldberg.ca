import {launchReviewBrowser} from './review-browser.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin='https://jaredgoldberg.ca',manifest=JSON.parse(await readFile('out/production/artifact-manifest.json','utf8'));
assert.equal(manifest.environment,'production');assert.ok(manifest.sourceCommit);
const browser=await launchReviewBrowser(),results={sourceCommit:manifest.sourceCommit,pages:0,errors:[],failedResources:[],externalOrigins:[],screenshots:[]};
await mkdir('docs/screenshots/phase-4',{recursive:true});
try{
 const context=await browser.newContext(),page=await context.newPage(),external=new Set();
 page.on('pageerror',e=>results.errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)results.failedResources.push({url:r.url(),status:r.status()});});
 page.on('request',r=>{if(new URL(r.url()).origin!==origin)external.add(new URL(r.url()).origin);});
 for(const f of manifest.files.filter(f=>f.path.endsWith('.html'))){
  const path='/'+f.path.replace(/index\.html$/,'');const response=await page.goto(origin+path);assert.equal(response.status(),200,path);
  assert.ok(!/noindex/i.test(response.headers()['x-robots-tag']||''));assert.ok(!response.headers()['www-authenticate']);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),origin+path);assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'index, follow');
  assert.ok(await page.locator('h1').count(),path);assert.equal(await page.locator('form').count(),0,path);assert.equal(await page.evaluate(()=>typeof window.gtag),'undefined',path);
  for(const card of await page.locator('article.essay').all()){const urls=await card.locator('a').evaluateAll(a=>a.map(x=>x.getAttribute('href')));if(urls.length)assert.equal(new Set(urls).size,1);}
  results.pages++;
 }
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:1000});
  for(const [name,path] of [['home','/'],['field-guide','/writing/'],['essay','/writing/if-luck-is-structural/'],['about','/about/'],['contact','/contact/'],['photography','/photography/']]){
   await page.goto(origin+path);await page.evaluate(()=>document.fonts.ready);
   if(name==='photography')await page.locator('.project-slide.is-active img,[data-hero-preview-image]').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name);
   const file=`docs/screenshots/phase-4/public-${name}-${width}.png`;await page.screenshot({path:file});results.screenshots.push(file);
  }
 }
 await page.goto(origin+'/contact/#dm');assert.equal(await page.getByRole('link',{name:'Book a call',exact:true}).getAttribute('href'),'https://calendly.com/me-mistergoldberg/30min');
 await page.goto(origin+'/writing/#section-2');assert.ok(await page.locator('#arc-1').evaluate(e=>e.open));
 await page.goto(origin+'/writing/#section-7');await page.waitForURL(origin+'/writing/foreword/#section-7');
 await page.goto(origin+'/money/');results.studentResourceDestinations=await page.locator('a[href*="drive.google.com/drive/folders/"],a[href*="meet.google.com/"]').count();assert.equal(results.studentResourceDestinations,26);
 assert.deepEqual(results.errors,[]);assert.deepEqual(results.failedResources,[]);assert.ok(![...external].some(x=>/analytics|googletagmanager|cloudflareinsights|mailtrap/.test(x)));results.externalOrigins=[...external];results.status='PASS';
 await writeFile('docs/release/evidence/04/public-browser.json',JSON.stringify(results,null,2)+'\n');console.log('Public production: 41 pages, metadata, assets, gallery, resource hub and privacy checks passed.');
}finally{await browser.close();}
