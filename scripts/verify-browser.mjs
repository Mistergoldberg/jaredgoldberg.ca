import {verifyEditorialImages} from './verify-editorial-images.mjs';
import {launchReviewBrowser} from './review-browser.mjs';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const guide=JSON.parse(await readFile('src/content/field-guide.json','utf8'));
const arcCount=id=>guide.arcs.find(a=>a.id===id).slugs.length;
const workTitles=guide.essays.filter(e=>guide.themes.find(t=>t.id==='work').slugs.includes(e.slug)).map(e=>e.title);
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173';
const screenshots=process.env.REVIEW_PHASE?`docs/screenshots/phase-${process.env.REVIEW_PHASE.replace(/^0/,'')}`:'docs/screenshots/phase-2d';await mkdir(screenshots,{recursive:true});
const browser=await launchReviewBrowser();
const results=[];
try{
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const audit=await readFile('scripts/audit-landing-layout.js','utf8');
 for(const route of ['/','/writing/if-luck-is-structural/','/writing/','/writing/foreword/','/work/','/work/china.html','/work/loblaw.html','/work/walmart.html','/work/canadian-tire.html','/about/','/contact/']){
  const response=await page.goto(origin+route);assert.equal(response.status(),200);if(origin==='https://jaredgoldberg.ca'){assert.ok(!/noindex/.test(response.headers()['x-robots-tag']||''));assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'index, follow');}else assert.match(response.headers()['x-robots-tag'],/noindex/);
  await page.locator('img').evaluateAll(imgs=>imgs.forEach(i=>i.loading='eager'));
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});
  for(const width of [320,390,768,834,1024,1440,1920]){
   await page.setViewportSize({width,height:1000});
   const geometry=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,h1:document.querySelectorAll('h1').length,ids:[...document.querySelectorAll('[id]')].map(e=>e.id),font:document.fonts.check('400 18px "JG Raleway"')}));
   assert.equal(geometry.overflow,false,`${route} ${width}: overflow`);assert.equal(geometry.h1,1);assert.equal(new Set(geometry.ids).size,geometry.ids.length);assert.ok(geometry.font);
   if(route==='/'){const r=await page.evaluate('('+audit+')()');assert.deepEqual(r.failures,[]);}
   else if(route==='/writing/if-luck-is-structural/') await page.evaluate(()=>{
    const column=document.querySelector('.essay-reading').getBoundingClientRect();
    for(const el of document.querySelectorAll('.essay-body p,.essay-body h2')){
     const box=el.getBoundingClientRect();if(Math.abs(box.left-column.left)>1||Math.abs(box.right-column.right)>1)throw new Error('Essay text column edges differ');
    }
   });
   if([390,834,1440].includes(width)){
    const name=width===390?'mobile':width===834?'tablet':'desktop';const kind=route==='/'?'landing':route==='/writing/'?'field-guide':route==='/writing/foreword/'?'foreword':route==='/about/'?'about':route==='/contact/'?'contact':route==='/work/'?'professional':route.startsWith('/work/')?route.split('/').at(-1).replace('.html',''):'essay';
    await page.screenshot({path:`${screenshots}/${kind}-${name}.png`,fullPage:true});
    if(width===1440){
     await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`${screenshots}/${kind}-desktop-top.png`});
     if(route==='/work/china.html'){await page.locator('#scale').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));await page.screenshot({path:`${screenshots}/${kind}-desktop-intervention.png`});await page.evaluate(()=>scrollTo(0,0));}
    }

   }
   results.push({route,width,passed:true});
  }
  // Check every local link on the redesigned pages, including fragments.
  const hrefs=await page.locator('a[href]').evaluateAll(xs=>[...new Set(xs.map(a=>a.href))]);
  for(const href of hrefs){const url=new URL(href);if(url.origin!==origin)continue;const r=await page.request.get(url.href);assert.equal(r.status(),200,href);if(url.hash){const html=await r.text();assert.ok(html.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`),href);}}
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.documentElement.style.fontSize='200%');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route+' 200% text overflow');await page.evaluate(()=>document.documentElement.style.fontSize='');
  await page.goto(origin+route);await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Skip to content');await page.keyboard.press('Enter');assert.equal(new URL(page.url()).hash,'#main');
 }
 // Capture mobile viewports in fresh pages, avoiding stale composited tiles after full-page captures.
 for(const [route,kind,details] of [
  ['/','landing',[]],['/writing/','field-guide',[]],['/writing/foreword/','foreword',[]],
  ['/work/','professional',[['#experience','experience']]],
  ['/work/china.html','china',[['#scale','intervention']]],
  ['/writing/if-luck-is-structural/','essay',[['.essay-aside','contents'],['.essay-body h2','reading']]]
 ]){
  const mobile=await browser.newPage({viewport:{width:390,height:844}});
  await mobile.goto(origin+route);
  await mobile.locator('img').evaluateAll(imgs=>imgs.forEach(i=>i.loading='eager'));
  await mobile.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});
  await mobile.screenshot({path:`${screenshots}/${kind}-mobile-top.png`});
  for(const [selector,name] of details){
   await mobile.locator(selector).first().evaluate(el=>scrollTo({top:scrollY+el.getBoundingClientRect().top-24,behavior:'instant'}));
   await mobile.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   await mobile.screenshot({path:`${screenshots}/${kind}-mobile-${name}.png`});
  }
  await mobile.close();
 }
 await page.goto(origin+'/work/');
 assert.equal(await page.locator('.practice-records > li').count(),5);
 await page.locator('.professional-background summary').focus();await page.keyboard.press('Enter');
 assert.ok(await page.locator('.professional-background .case-prose').isVisible());
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.documentElement.style.fontSize='200%');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Expanded professional background at 200%');
 await page.evaluate(()=>document.documentElement.style.fontSize='');
 assert.equal(await page.locator('.site-nav a[aria-current]').textContent(),'Work');
 await page.locator('.professional-feature-copy .text-link').focus();await page.keyboard.press('Enter');
 await page.waitForURL(origin+'/work/china.html');
 assert.equal(await page.locator('.site-nav a[aria-current]').textContent(),'Work');
 assert.equal(await page.locator('.case-section').count(),8);
 await page.locator('.case-index a[href="#scale"]').focus();await page.keyboard.press('Enter');
 assert.equal(new URL(page.url()).hash,'#scale');
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:844});
  await page.evaluate(()=>{for(const el of document.querySelectorAll('.case-prose p')){const a=el.getBoundingClientRect(),b=el.parentElement.getBoundingClientRect();if(Math.abs(a.left-b.left)>1||Math.abs(a.right-b.right)>1)throw new Error('Case study text edges differ');}});
 }
 await page.goto(origin+'/writing/if-luck-is-structural/');
 assert.equal(await page.locator('.essay-body .heading-symbol:visible').count(),0);
 assert.equal(await page.locator('.essay-body h2').count(),await page.locator('.essay-aside li').count());
 assert.ok(!/\p{Extended_Pictographic}/u.test((await page.locator('.essay-aside nav').innerText())));
 await page.goto(origin+'/photography/');await page.setViewportSize({width:1440,height:900});
 await page.locator('[data-menu-toggle]').click();
 for(const label of ['Home','Projects','Work','About','Writing','Contact'])assert.ok(await page.getByRole('link',{name:label,exact:true}).isVisible());
 await page.keyboard.press('Escape');
 const before=await page.locator('.project-slide.is-active').getAttribute('data-slide-id');
 await page.locator('[data-hero-next]').click();
 await page.waitForFunction(previous=>document.querySelector('.project-slide.is-active')?.getAttribute('data-slide-id')!==previous,before);
 assert.notEqual(await page.locator('.project-slide.is-active').getAttribute('data-slide-id'),before);
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.project-slide.is-active')).opacity==='1' && [...document.querySelectorAll('.project-slide:not(.is-active)')].every(e=>getComputedStyle(e).opacity==='0'));
 await page.screenshot({path:`${screenshots}/photography-desktop.png`});
 await page.setViewportSize({width:390,height:844});
 await page.waitForFunction(()=>document.querySelector('.project-slide.is-active img')?.complete);
 await page.screenshot({path:`${screenshots}/photography-mobile.png`});
 await page.goto(origin+'/writing/');
 assert.equal(await page.locator('.archive-list > li:visible').count(),guide.essays.length);
 const workFilter=page.locator('button[data-theme="work"]');await workFilter.focus();await page.keyboard.press('Enter');
 assert.equal(await page.locator('.archive-list > li:visible').count(),workTitles.length);
 assert.equal(await workFilter.getAttribute('aria-pressed'),'true');
 assert.deepEqual(await page.locator('.archive-list > li:visible .archive-title').allTextContents(),workTitles);
 await page.locator('button[data-theme="all"]').click();assert.equal(await page.locator('.archive-list > li:visible').count(),guide.essays.length);
 await page.locator('#arc-4 summary').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#arc-4 li a:visible').count(),arcCount('arc-4'));
 await page.goto(origin+'/writing/if-luck-is-structural/');
 assert.equal(await page.locator('.site-nav a[aria-current]').textContent(),'Writing');
 await page.locator('.essay-hero-series a').click();
 await page.locator('#arc-2[open] li a').first().waitFor({state:'visible'});
 assert.equal(await page.locator('#arc-2 li a:visible').count(),arcCount('arc-2'));
 await page.goto(origin+'/writing/');await page.locator('.guide-feature-series a').click();
 // hashchange runs asynchronously after a same-page anchor click.
 await page.locator('#arc-2[open] li a').first().waitFor({state:'visible'});
 assert.equal(await page.locator('#arc-2 li a:visible').count(),arcCount('arc-2'));
 const noScript=await browser.newContext({javaScriptEnabled:false});const plain=await noScript.newPage();await plain.goto(origin+'/writing/');
 assert.equal(await plain.locator('.archive-list > li:visible').count(),guide.essays.length);assert.equal(await plain.locator('.theme-filters').isVisible(),false);await noScript.close();
 results.push({professionalIndex:true,professionalCase:true,professionalKeyboardLinks:true,quietEssayHeadings:true,themeFilter:true,seriesKeyboard:true,seriesDeepLinks:true,currentNavigation:true,noJavaScriptArchive:true});
 results.push(await verifyEditorialImages(browser,origin));
 assert.deepEqual(errors,[]);results.push({galleryNavigation:true,slideAdvance:true,browserErrors:errors});
 await writeFile(`docs/audit/browser-results-${process.env.REVIEW_PHASE||'02d'}.json`,JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
