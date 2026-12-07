import {launchReviewBrowser} from './review-browser.mjs';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {guide} from '../src/components/field-guide.mjs';
import {professional} from '../src/components/professional.mjs';
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173';
const screenshots=process.env.REVIEW_PHASE?`docs/screenshots/phase-${process.env.REVIEW_PHASE.replace(/^0/,'')}`:'docs/screenshots/phase-2d';await mkdir(screenshots,{recursive:true});
const browser=await launchReviewBrowser();const results=[];
try{
 for(const [device,width] of [['desktop',1440],['tablet',834],['mobile',390]]){
  const page=await browser.newPage({viewport:{width,height:1000}});await page.goto(origin+'/contact/');await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('.site-nav [aria-current]').textContent(),'Contact');
  assert.equal(await page.getByRole('textbox').count(),5);
  const snapshot=await page.locator('main').ariaSnapshot();assert.match(snapshot,/textbox "Name"/);assert.match(snapshot,/textbox "Email"/);
  await writeFile(`docs/audit/contact-accessibility-${device}-${process.env.REVIEW_PHASE||'02d'}.txt`,snapshot);
  await page.screenshot({path:`${screenshots}/contact-${device}.png`,fullPage:true});await page.screenshot({path:`${screenshots}/contact-${device}-top.png`});
  const requests=[];page.on('request',r=>requests.push(r.url()));
  await page.getByLabel('Name',{exact:true}).focus();
  for(const id of ['inquiry-name','inquiry-email','inquiry-problem','inquiry-success','inquiry-constraints']){assert.equal(await page.evaluate(()=>document.activeElement.id),id);assert.ok(await page.evaluate(()=>document.activeElement.matches(':focus-visible')&&parseFloat(getComputedStyle(document.activeElement).outlineWidth)>0));await page.keyboard.press('Tab');}
  await page.keyboard.press('Enter');assert.equal(await page.locator('[aria-invalid=true]').count(),4);assert.equal(await page.evaluate(()=>document.activeElement.id),'inquiry-errors');
  await page.locator('#inquiry-errors a[href="#inquiry-name"]').click();assert.equal(await page.evaluate(()=>document.activeElement.id),'inquiry-name');
  if(device==='mobile')await page.screenshot({path:`${screenshots}/contact-mobile-errors.png`,fullPage:true});
  await page.getByLabel('Name',{exact:true}).fill('   ');await page.getByLabel('Email',{exact:true}).fill('invalid');await page.getByRole('button',{name:'Start a conversation',exact:true}).click();assert.equal(await page.locator('[aria-invalid=true]').count(),4);
  for(const [id,value] of [['name','Alex Example'],['email','alex@example.invalid'],['problem','A sample workflow has too many handoffs.'],['success','Fewer handoffs and clear ownership.']])await page.locator('#inquiry-'+id).fill(value);
  await page.getByRole('button',{name:'Start a conversation',exact:true}).click();assert.equal(await page.locator('[aria-invalid=true]').count(),0);assert.match(await page.getByRole('status').textContent(),/nothing sent/);assert.equal(await page.evaluate(()=>document.activeElement.id),'inquiry-status');
  if(device==='mobile')await page.screenshot({path:`${screenshots}/contact-mobile-checked.png`,fullPage:true});
  await page.locator('#inquiry-name').evaluate(e=>e.value='x'.repeat(121));await page.getByRole('button',{name:'Start a conversation',exact:true}).click();assert.match(await page.locator('#name-error').textContent(),/120/);
  await page.getByRole('button',{name:'Clear form',exact:true}).click();assert.deepEqual(await page.getByRole('textbox').evaluateAll(xs=>xs.map(x=>x.value)),['','','','','']);assert.equal(await page.evaluate(()=>document.activeElement.id),'inquiry-name');
  assert.deepEqual(requests,[]);assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]),[0,0,'']);
  await page.goto(origin+'/contact/#dm');assert.ok(await page.locator('#dm').isVisible());
  const booking=page.getByRole('link',{name:'Book a call',exact:true});assert.equal(await booking.getAttribute('href'),'https://calendly.com/me-mistergoldberg/30min');
  let intercepted=false;await page.route('https://calendly.com/**',route=>{intercepted=true;return route.abort();});await booking.click();assert.equal(intercepted,true);
  results.push({device,width,labels:true,keyboardOrderAndFocus:true,errorSummaryAndLinks:true,requiredAndEmailValidation:true,lengthValidation:true,optionalConstraints:true,localOnlyResult:true,clear:true,noSubmissionRequests:true,noPageStorage:true,historicalAnchor:true,calendlyNavigationIntercepted:true});await page.close();
 }
 for(const mode of ['disabled','script-failure']){
  const context=await browser.newContext({javaScriptEnabled:mode!=='disabled'});if(mode==='script-failure')await context.route('**/assets/js/contact.js',r=>r.abort());const p=await context.newPage();await p.goto(origin+'/contact/');assert.equal(await p.getByRole('button',{name:'Start a conversation'}).isEnabled(),false);assert.ok(await p.getByRole('link',{name:'Book a call',exact:true}).isVisible());await context.close();
 }
 const page=await browser.newPage();const routes=['/','/about/','/writing/','/writing/foreword/','/work/',...guide.essays.map(e=>'/'+e.source.replace(/index\.html$/,'')),...[professional.featured,...professional.accounts].map(a=>a.path)];
 for(const route of routes){await page.goto(origin+route);const cta=page.locator('.contact a.button');assert.equal(await cta.count(),1,route);assert.equal(await cta.getAttribute('href'),'/contact/',route);if(route==='/')assert.equal(await page.locator('.contact h2').textContent(),'Need a hand?');await cta.click();await page.waitForURL(origin+'/contact/');}
 const original=await readFile('contact/index.html','utf8'),generated=await readFile('dist/contact/index.html','utf8');
 const metadata=s=>s.match(/<meta (?:name="(?:description|twitter:[^"]+)"|property="[^"]+")[^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g);
 assert.deepEqual(metadata(generated),metadata(original));assert.ok(generated.includes("form-action 'none'; connect-src 'none'"));
 await writeFile(`docs/audit/contact-browser-${process.env.REVIEW_PHASE||'02d'}.json`,JSON.stringify({results,allSharedCTAs:routes,noJavaScript:true,scriptFailure:true,metadataPreserved:true,screenReaderScope:'Automated accessibility tree, labels, required/invalid states and live regions; no manual assistive-technology session.'},null,2)+'\n');console.log(`Contact checks passed; ${routes.length} shared CTAs navigate correctly.`);
}finally{await browser.close();}
