import {launchReviewBrowser} from './review-browser.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.env.PREVIEW_URL;assert.equal(origin,'https://qa.jaredgoldberg.ca');
const axePath=process.env.AXE_SOURCE;if(!axePath)throw Error('Set AXE_SOURCE to the pinned axe-core 4.14.1 axe.min.js test file');
const axe=await readFile(axePath,'utf8');const browser=await launchReviewBrowser();const results=[];
try{
 const context=await browser.newContext();await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 const page=await context.newPage();
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:1000});
  for(const path of ['/','/writing/','/writing/if-luck-is-structural/','/about/','/contact/','/work/loblaw.html','/photography/']){
   await page.goto(origin+path);await page.evaluate(()=>document.fonts.ready);await page.addScriptTag({content:axe});
   const r=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
   results.push({path,width,violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))})),passes:r.passes.length,incomplete:r.incomplete.map(x=>x.id)});
  }
 }
 await writeFile('docs/release/evidence/03b/accessibility.json',JSON.stringify({tool:'axe-core 4.14.1',scope:'Automated WCAG A/AA checks; manual screen-reader and physical-device checks outstanding.',results},null,2)+'\n');
 console.log(JSON.stringify(results.map(r=>({path:r.path,width:r.width,violations:r.violations.map(v=>v.id)})),null,2));
}finally{await browser.close();}
