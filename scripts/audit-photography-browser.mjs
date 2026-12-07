import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const phase=process.env.PHOTO_PHASE||'before',origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173';
const manifest=JSON.parse(await readFile('src/content/photography-assets.json','utf8'));
const extras=JSON.parse(await readFile('src/content/photography-high-resolution.json','utf8').catch(()=>' {"files":[]}'));
const files=[...manifest.files,...extras.files];
const browser=await chromium.launch({channel:'chrome',headless:true}),results=[];
await mkdir('docs/screenshots/phase-3c',{recursive:true});
try{
 for(const [width,height,dpr]of[[1440,900,1],[1440,900,2],[1920,1080,1],[1920,1080,2],[2560,1440,1],[2560,1440,2],[390,844,3],[844,390,2]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,reducedMotion:'reduce'}),page=await context.newPage();
  await page.goto(origin+'/photography/');
  const total=await page.locator('[data-hero-slide]').count();
  for(let index=0;index<total;index++){
   await page.locator('.project-slide.is-active .project-slide__media img').evaluate(i=>i.decode());await page.locator('[data-hero-preview-image]').evaluate(i=>i.decode());
   const row=await page.evaluate(()=>{const describe=i=>{const r=i.getBoundingClientRect();return{source:new URL(i.currentSrc).pathname,renderedWidth:r.width,renderedHeight:r.height,naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight,sizes:i.sizes}};return{slide:document.querySelector('.project-slide.is-active').dataset.slideId,active:describe(document.querySelector('.project-slide.is-active .project-slide__media img')),preview:describe(document.querySelector('[data-hero-preview-image]')),dpr:devicePixelRatio}});
   for(const key of ['active','preview']){const f=files.find(f=>f.output===row[key].source);row[key].encodedWidth=f?.width;row[key].encodedHeight=f?.height;row[key].bytes=f?.bytes;}
   results.push({width,height,...row});
   if(index===0&&width===1920&&dpr===2)await page.locator('[data-hero-next]').screenshot({path:`docs/screenshots/phase-3c/gallery-preview-${phase}-1920-dpr2.png`});
   if(index===0&&((width===1440&&dpr===1)||width===390))await page.screenshot({path:`docs/screenshots/phase-3c/gallery-${phase}-${width}.png`});
   if(index<total-1){const old=row.slide;await page.locator('[data-hero-next]').click();await page.waitForFunction(id=>document.querySelector('.project-slide.is-active').dataset.slideId!==id,old);}
  }
  await context.close();
 }
 await writeFile(`docs/release/evidence/03c/photography-${phase}.json`,JSON.stringify({phase,origin,scope:'17 slides at six desktop width/density combinations plus portrait/landscape mobile; reduced motion stabilizes image selection for inspection.',results},null,2)+'\n');console.log(`${phase}: ${results.length} slide/viewport image audits recorded`);
}finally{await browser.close();}
