import {launchReviewBrowser} from './review-browser.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173',browser=await launchReviewBrowser(),results=[];
const phase=process.env.REVIEW_PHASE||'03c',shots=`docs/screenshots/phase-${phase.replace(/^0/,'')}`,evidence=`docs/release/evidence/${phase}`;
await mkdir(shots,{recursive:true});await mkdir(evidence,{recursive:true});
try{
 for(const [name,width,height,mobile]of[['desktop',1440,900,false],['mobile',390,844,true]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/photography/');await page.waitForFunction(()=>document.querySelector('.project-slide.is-active')?.getAttribute('role')==='group');
  assert.equal(await page.locator('h1').textContent(),'Behind the Camera');assert.equal(await page.locator('[data-menu-toggle]').count(),1);
  const trigger=page.getByRole('button',{name:'Jared Goldberg, open navigation'});assert.ok((await trigger.evaluate(e=>getComputedStyle(e).fontFamily)).includes('JG Raleway'));
  assert.ok(!(await page.locator('meta[name=viewport]').getAttribute('content')).match(/maximum-scale|user-scalable=no/));assert.equal(await page.locator('[data-zoom-lock]').count(),0);
  await trigger.focus();await page.keyboard.press('Enter');assert.equal(await trigger.getAttribute('aria-expanded'),'true');assert.ok(await page.locator('main').evaluate(e=>e.inert));assert.equal(Math.round((await page.locator('.menu-panel__sheet').boundingBox()).x),0);assert.equal(await page.locator('[data-photo-pause], [data-photo-previous]').count(),0);
  assert.deepEqual(await page.locator('.menu-panel__link').evaluateAll(a=>a.map(x=>({text:x.textContent,href:x.getAttribute('href')}))),[{text:'Home',href:'/'},{text:'Projects',href:'/#projects'},{text:'Work',href:'/work/'},{text:'About',href:'/about/'},{text:'Writing',href:'/writing/'},{text:'Contact',href:'/contact/'}]);
  const close=page.locator('.menu-panel__close'),last=page.locator('.menu-panel__link').last();await close.focus();await page.keyboard.press('Shift+Tab');assert.ok(await last.evaluate(e=>e===document.activeElement));await page.keyboard.press('Tab');assert.ok(await close.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:`${shots}/gallery-menu-${name}.png`});await page.keyboard.press('Escape');assert.ok(await trigger.evaluate(e=>e===document.activeElement));assert.equal(await trigger.getAttribute('aria-expanded'),'false');assert.ok(await page.locator('[data-menu-panel]').evaluate(e=>e.inert));
  await page.keyboard.press('Space');assert.equal(await trigger.getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');
  const before=await page.locator('.project-slide.is-active').getAttribute('data-slide-id');await page.locator('[data-hero-next]').click();await page.waitForFunction(old=>document.querySelector('.project-slide.is-active').dataset.slideId!==old,before);
  assert.ok(await page.locator('.project-slide.is-active img').evaluate(i=>i.dataset.decodedSource===i.currentSrc));assert.match(await page.locator('[data-photo-status]').innerText(),/Photograph 2 of 17/);
  await page.locator('[data-hero-next]').focus();await page.keyboard.press('ArrowLeft');await page.waitForFunction(old=>document.querySelector('.project-slide.is-active').dataset.slideId===old,before);
  assert.equal(await page.locator('.project-slide.is-active').evaluate(e=>getComputedStyle(e).transitionDuration),'0s');
  assert.equal(await page.locator('[data-hero]').evaluate(e=>{const event=new WheelEvent('wheel',{deltaY:100,ctrlKey:true,bubbles:true,cancelable:true});e.dispatchEvent(event);return event.defaultPrevented;}),false);
  assert.equal(await page.evaluate(()=>{const event=new Event('gesturestart',{bubbles:true,cancelable:true});document.dispatchEvent(event);return event.defaultPrevented;}),false);
  if(mobile){
   await trigger.tap();assert.equal(await trigger.getAttribute('aria-expanded'),'true');await close.tap();
   await page.setViewportSize({width:844,height:390});await page.locator('[data-hero-next]').tap();await page.waitForFunction(old=>document.querySelector('.project-slide.is-active').dataset.slideId!==old,before);await page.locator('.project-slide.is-active img').evaluate(i=>i.decode());assert.ok((await page.locator('.project-slide.is-active img').evaluate(i=>i.currentSrc)).includes('/landscape/'));
   await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('.project-slide.is-active img').currentSrc.includes('/portrait/'));await page.locator('.project-slide.is-active img').evaluate(i=>i.decode());assert.ok((await page.locator('.project-slide.is-active img').evaluate(i=>i.currentSrc)).includes('/portrait/'));
  }
  assert.deepEqual(errors,[]);results.push({name,wordmarkMenu:true,focusContainmentAndRestoration:true,semanticHeading:true,zoomRestrictionsRemoved:true,decodedBeforeSwitch:true,reducedMotion:true,resizingAndOrientation:true,errors});await context.close();
 }
 const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:2}),page=await context.newPage();await page.goto(origin+'/photography/');assert.equal(await page.locator('[data-photo-pause], [data-photo-previous]').count(),0);const old=await page.locator('.project-slide.is-active').getAttribute('data-slide-id');await page.locator('[data-hero-next]').focus();await page.keyboard.press('ArrowRight');await page.waitForFunction(x=>document.querySelector('.project-slide.is-active').dataset.slideId!==x,old);assert.ok(await page.locator('.project-slide.is-active img').evaluate(i=>i.dataset.decodedSource===i.currentSrc));await page.screenshot({path:`${shots}/gallery-transition-1920-dpr2.png`});await context.close();
 await writeFile(`${evidence}/photography-functional.json`,JSON.stringify({origin,results,normalMotionTransitionDecoded:true,physicalDeviceScope:'Browser mobile emulation and zoom-event checks; physical pinch/swipe and manual VoiceOver/NVDA remain outstanding.'},null,2)+'\n');console.log('Gallery menu, keyboard, zoom, responsive sources and decoded transitions passed.');
}finally{await browser.close();}
