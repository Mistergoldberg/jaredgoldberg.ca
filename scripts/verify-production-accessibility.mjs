import {launchReviewBrowser} from './review-browser.mjs';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
if(!process.env.AXE_PATH)throw new Error('Set AXE_PATH to axe-core 4.14.1 axe.min.js');
const b=await launchReviewBrowser(),results=[];
try{for(const width of [390,1440])for(const path of ['/','/writing/','/writing/if-luck-is-structural/','/about/','/contact/','/work/china.html','/photography/']){
 const p=await b.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});await p.goto('https://jaredgoldberg.ca'+path);await p.addScriptTag({path:process.env.AXE_PATH});
 const a=await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));results.push({width,path,violations:a.violations});await p.close();}
await writeFile('docs/release/evidence/04/public-accessibility.json',JSON.stringify({engine:'Chrome',axe:'4.14.1',scope:'Automated WCAG A/AA sample; not manual certification.',results},null,2)+'\n');assert.ok(results.every(r=>r.violations.length===0),'Accessibility violations: see public-accessibility.json');console.log(JSON.stringify(results.map(r=>({width:r.width,path:r.path,violations:r.violations.length}))));
}finally{await b.close();}
