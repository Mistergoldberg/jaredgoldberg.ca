import {essayImage} from '../content/editorial-images.mjs';
import {readFileSync} from 'node:fs';
import {essayEntry,guide} from './field-guide.mjs';
import {escapeHTML as e,image,projectGrid,essayGrid,contact,page} from './editorial.mjs';
import {essayStructure,repairSourceLinks} from './essay-structure.mjs';
const relationships=JSON.parse(readFileSync(new URL('../content/relationships.json',import.meta.url)));
// Narrow adapter for the existing wiki-format sources; fail if their structure changes.
// Keep the essay's original HTML sections, citations, IDs and sequence verbatim.
export function extractEssay(source) {
  const main=source.match(/<main class="wiki-main">([\s\S]*?)<\/main>/)?.[1];
  if(!main)throw new Error('Missing source essay main');
  const boundary=main.indexOf('<section class="essay-footer-links');
  if(boundary<0)throw new Error('Missing continuation boundary');
  const titleMatch=main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  if(!titleMatch||(main.match(/<h1\b/g)||[]).length!==1)throw new Error('Expected one source essay title');
  const content=main.slice(0,boundary).trim();
  const body=content.replace(titleMatch[0],'');
  const continuation=main.slice(boundary).match(/^<section\b[\s\S]*?<\/section>/)?.[0];
  const structured=source.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if(!titleMatch||!continuation||!structured)throw new Error('Incomplete source');
  const schema=JSON.parse(structured);
  if(!schema.datePublished||!schema.author?.name)throw new Error('Missing publication date or author');
  const tail=main.slice(boundary+continuation.length).trim();
  if(tail&&(!/^<section id="adventure" class="wiki-section">[\s\S]*<\/section>$/.test(tail)||(tail.match(/<section\b/g)||[]).length!==1))throw new Error('Unmapped content after continuation');
  const words=body.replace(/<[^>]+>/g,' ').match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length||0;
  const head=source.match(/<head>([\s\S]*?)<\/head>/)[1];
  const metadata=(head.match(/<meta (?:name="(?:description|twitter:[^"]+)"|property="[^"]+")[^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g)||[]).join('\n');
  const structure=essayStructure(body);
  return {title:titleMatch[1],body,adaptedBody:repairSourceLinks(structure.body),headings:structure.headings,siteNavigation:main.includes('id="adventure"'),content,continuation,schema,metadata,words,readingMinutes:Math.max(1,Math.ceil(words/220))};
}
export function essayPage(source,entry) {
  const essay=extractEssay(source);
  const relation=relationships.essays[entry.slug];
  const inventory=guide.essays.find(w=>w.slug===entry.slug);
  const arc=guide.arcs.find(a=>a.id===inventory?.arcId);
  const date=new Date(essay.schema.datePublished+'T12:00:00Z').toLocaleDateString('en-CA',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
  const headings=essay.headings;
  const illustration=essayImage(entry.slug,'hero');
  const body=`<article class="longform"><header class="essay-hero wrap"><div class="essay-hero-copy stack"><p class="eyebrow">${e(entry.category)}</p>${arc?`<p class="essay-hero-series"><a href="/writing/#${arc.id}">${e(arc.title)}</a> · ${inventory.placementStatus==='proposed'?'Proposed investigation':inventory.orderWithinArc+' of '+arc.slugs.length}</p>`:''}<h1>${essay.title}</h1><p class="essay-deck">${e(entry.summary)}</p><p class="essay-meta"><span>By ${e(essay.schema.author.name)}</span><time datetime="${e(essay.schema.datePublished)}">${date}</time><span>${essay.readingMinutes} min read</span></p></div><figure class="essay-hero-image">${image(illustration,{eager:true})}</figure></header><div class="essay-layout wrap"><aside class="essay-aside"><p class="eyebrow">In this essay</p><nav aria-label="On this page"><ol>${essayContents(headings)}</ol></nav><p class="essay-series">${e(essay.schema.isPartOf?.name||'From the field guide')}</p></aside><div class="essay-reading"><div class="essay-body">${essay.adaptedBody}</div><nav class="essay-continuation" aria-label="Essay series">${essay.continuation}</nav></div></div></article>${essay.siteNavigation?'<span id="adventure" aria-hidden="true"></span>':''}${relation?projectGrid({ids:relation.projects,focused:relation.projects.length===1,introduction:relation.introduction}):projectGrid({compact:true})}${relation?essayGrid(relation.relatedWriting.map(essayEntry),{illustrated:false}):essayGrid(arc.slugs.filter(slug=>slug!==entry.slug).slice(0,2).map(essayEntry),{illustrated:false})}${contact()}`;
  return page({title:essay.title+' | Jared Goldberg',path:entry.path,navigationPath:`/writing/${entry.slug}/`,body,originalMetadata:essay.metadata});
}

// Media-only adapter: the 25 unconverted essays retain their existing template and prose.
export function addLegacyEssayHero(source,slug){
  if(!/<main class="wiki-main">/.test(source))throw new Error('Unknown legacy essay shell: '+slug);
  const title=/<h1 class="essay-title">[\s\S]*?<\/h1>/g;
  if([...source.matchAll(title)].length!==1)throw new Error('Expected one essay title: '+slug);
  return source.replace(title,heading=>heading+`<figure class="legacy-essay-hero">${image(essayImage(slug,'legacy'),{eager:true})}</figure>`).replace('</head>','<link rel="stylesheet" href="/assets/css/editorial-images.css"></head>');
}

export function essayContents(headings){
 let result='';
 for(let i=0;i<headings.length;i++){
  const h=headings[i];if(h.level!==2)throw new Error('Unexpected TOC hierarchy');
  result+=`<li><a href="#${e(h.id)}">${h.label}</a>`;
  if(headings[i+1]?.level===3){result+='<ol class="essay-subsections">';while(headings[i+1]?.level===3){const child=headings[++i];result+=`<li><a href="#${e(child.id)}">${child.label}</a></li>`;}result+='</ol>';}
  result+='</li>';
 }
 return result;
}
