import {launchReviewBrowser} from './review-browser.mjs';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await launchReviewBrowser(),origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173',results=[];
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  await page.goto(origin+'/photography/');
  await page.addScriptTag({path:process.env.AXE_PATH||'/private/tmp/jg-03b-a11y/node_modules/axe-core/axe.min.js'});
  for(const menu of ['closed','open']){
   if(menu==='open')await page.locator('[data-menu-toggle]').click();
   const audit=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
   results.push({width,menu,violations:audit.violations});
  }
  await page.close();
 }
 await writeFile('docs/release/evidence/03c/photography-accessibility.json',JSON.stringify({origin,results},null,2)+'\n');
 assert.ok(results.every(r=>r.violations.length===0),JSON.stringify(results));console.log('Gallery accessibility checks passed at both widths with menu open and closed.');
}finally{await browser.close();}
