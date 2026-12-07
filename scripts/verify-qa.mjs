import {launchReviewBrowser} from './review-browser.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {request} from 'playwright';
const origin=process.env.PREVIEW_URL;
assert.equal(origin,'https://qa.jaredgoldberg.ca');
const engine=process.env.REVIEW_BROWSER||'chromium';
const manifest=JSON.parse(await readFile('out/staging/artifact-manifest.json','utf8'));
const phase=process.env.REVIEW_PHASE||'03b';
assert.match(phase,/^\d{2}[a-z](?:-[a-z]+)?$/);
const folder=`docs/screenshots/phase-${phase.replace(/^0/,'')}`;await mkdir(folder,{recursive:true});
const sha=b=>createHash('sha256').update(b).digest('hex');
const route=f=>'/'+f.path.replace(/index\.html$/,'');
const browser=await launchReviewBrowser();
const result={engine,sourceCommit:manifest.sourceCommit,files:manifest.files.length,pages:0,errors:[],screenshots:[],blockedExternalOrigins:[],accessibilityScope:'Automated semantic/keyboard/layout checks; manual VoiceOver/NVDA and physical devices outstanding.'};
try{
 const context=await browser.newContext();const external=new Set();
 await context.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin){external.add(u.origin);return r.abort();}return r.continue();});
 const page=await context.newPage();page.on('pageerror',e=>result.errors.push(e.message));
 if(engine==='chromium'){
  const anonymous=await request.newContext();const wrong=await request.newContext({httpCredentials:{username:'invalid',password:'invalid',origin,send:'always'}});
  // Bounded parallel verification: public assets and pages are protected, not just the homepage.
  let index=0;await Promise.all(Array.from({length:6},async()=>{
   while(index<manifest.files.length){const f=manifest.files[index++],url=origin+route(f);
    const response=await context.request.get(url);assert.equal(response.status(),200,url);assert.equal(sha(await response.body()),f.sha256,url);
    assert.match(response.headers()['x-robots-tag'],/noindex/);assert.match(response.headers()['cache-control'],/no-store/);
    assert.equal((await anonymous.get(url)).status(),401,url);assert.equal((await wrong.get(url)).status(),401,url);
   }
  }));
  for(const p of ['/docs/release/DEPLOYMENT.md','/src/content/about.json','/artifact-manifest.json','/.env','/landing-prototype.html','/review/images/'])assert.ok([403,404].includes((await context.request.get(origin+p)).status()),p);
  assert.equal((await context.request.post(origin+'/contact/',{data:'synthetic-no-personal-information'})).status(),403);
  assert.equal((await anonymous.head(origin+'/')).status(),401);await anonymous.dispose();await wrong.dispose();
  result.fullHttpIntegrity=true;result.everyFileAnonymousAndWrongCredentialsDenied=true;result.privateFilesExcluded=true;result.postDenied=true;
 }
 for(const f of manifest.files.filter(f=>f.path.endsWith('.html'))){
  const path=route(f),response=await page.goto(origin+path);assert.equal(response.status(),200,path);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://jaredgoldberg.ca'+path);
  assert.equal(await page.evaluate(()=>typeof window.gtag),'undefined');
  assert.ok(await page.locator('html').getAttribute('lang'));
  assert.ok(await page.locator('h1').count(),path);
  for(const card of await page.locator('article.essay').all()){
   const links=await card.locator('a').evaluateAll(a=>a.map(x=>x.getAttribute('href')));if(links.length)assert.equal(new Set(links).size,1);
  }
  result.pages++;
 }
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:1000});
  for(const [name,path] of [['home','/'],['field-guide','/writing/'],['essay','/writing/if-luck-is-structural/'],['about','/about/'],['contact','/contact/'],['photography','/photography/']]){
   await page.goto(origin+path);await page.evaluate(()=>document.fonts.ready);
   if(name==='photography')await page.locator('.project-slide.is-active img, [data-hero-preview-image]').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name);
   const file=`${folder}/${engine}-${name}-${width}.png`;await page.screenshot({path:file});result.screenshots.push(file);
   await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>document.activeElement!==document.body),name);
  }
 }
 await page.goto(origin+'/contact/#dm');assert.equal(await page.locator('form').count(),0);assert.equal(await page.getByRole('link',{name:'Book a call',exact:true}).getAttribute('href'),'https://calendly.com/me-mistergoldberg/30min');
 await page.goto(origin+'/writing/#section-2');assert.ok(await page.locator('#arc-1').evaluate(e=>e.open));
 await page.goto(origin+'/writing/#section-7');await page.waitForURL(origin+'/writing/foreword/#section-7');
 await page.goto(origin+'/photography/');await page.locator('[data-hero-next]').click();assert.ok(await page.locator('.project-slide.is-active').count());
 assert.deepEqual(result.errors,[]);assert.ok(![...external].some(u=>/analytics|googletagmanager|cloudflareinsights/.test(u)));
 result.blockedExternalOrigins=[...external];result.status='PASS';
 await writeFile(`docs/release/evidence/${phase}/qa-${engine}.json`,JSON.stringify(result,null,2)+'\n');console.log(`${engine}: QA pages, protection, navigation and responsive checks passed`);
}finally{await browser.close();}
