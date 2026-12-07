import {launchReviewBrowser} from './review-browser.mjs';
import {writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
if(!process.env.AXE_PATH)throw new Error('Set AXE_PATH to the axe-core 4.14.1 axe.min.js file; see the 03C handoff.');
const evidence=`docs/release/evidence/${process.env.REVIEW_PHASE||'03c'}`;await mkdir(evidence,{recursive:true});
const browser=await launchReviewBrowser(),origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173',results=[];
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  await page.goto(origin+'/photography/');
  await page.addScriptTag({path:process.env.AXE_PATH});
  for(const menu of ['closed','open']){
   if(menu==='open')await page.locator('[data-menu-toggle]').click();
   const audit=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
   results.push({width,menu,violations:audit.violations});
  }
  await page.close();
 }
 await writeFile(`${evidence}/photography-accessibility.json`,JSON.stringify({origin,results},null,2)+'\n');
 assert.ok(results.every(r=>r.violations.length===0),JSON.stringify(results));console.log('Gallery accessibility checks passed at both widths with menu open and closed.');
}finally{await browser.close();}
