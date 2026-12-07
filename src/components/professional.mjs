import {readFileSync} from 'node:fs';
import {page,image,sectionHeading,contact,projectGrid,essayGrid,escapeHTML as e} from './editorial.mjs';
import {essayEntry} from './field-guide.mjs';
import {splitHeading} from './source-headings.mjs';
export const professional=JSON.parse(readFileSync(new URL('../content/professional.json',import.meta.url)));
const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const number=i=>String(i+1).padStart(2,'0');
export function extractProfessional(source) {
  const main=source.match(/<main class="wiki-main">([\s\S]*?)<\/main>/)?.[1];
  if(!main)throw new Error('Missing professional source main');
  const rawSections=[...main.matchAll(/<section id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)];
  if(rawSections.length!==(main.match(/<section\b/g)||[]).length||main.replace(/<section id="([^"]+)"[^>]*>[\s\S]*?<\/section>/g,'').trim())throw new Error('Unmapped professional source structure');
  const ids=rawSections.map(m=>m[1]);if(new Set(ids).size!==ids.length)throw new Error('Duplicate professional section IDs');
  let continuation=null;
  const sections=rawSections.filter(m=>!['adventure','next'].includes(m[1])).map(m=>{
    const heading=m[2].match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/)?.[1];
    const body=m[2].match(/<div class="card">([\s\S]*)<\/div>/)?.[1].trim();
    if(!heading||!body)throw new Error('Incomplete professional section: '+m[1]);
    return {id:m[1],heading:splitHeading(heading).label,body};
  });
  const next=rawSections.find(m=>m[1]==='next');
  if(next){
    const link=next[2].match(/^\s*<h2 class="section-title"><a href="([^"]+)">([^<]+)<\/a><\/h2>\s*$/);
    if(!link)throw new Error('Unmapped professional continuation');
    continuation={id:'next',href:link[1],title:splitHeading(link[2]).label,original:next[0]};
  }
  if(!sections.length)throw new Error('No professional source sections');
  const metadata=(source.match(/<head>([\s\S]*?)<\/head>/)?.[1].match(/<meta (?:name="(?:description|twitter:[^"]+)"|property="[^"]+")[^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g)||[]).join('\n');
  return {sections,metadata,continuation,sectionIds:ids,siteNavigation:ids.includes('adventure')};
}
export function experienceExcerpt(record) {
  const source=read(record.source);
  const section=[...source.matchAll(/<section id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)].find(m=>m[1]===record.section)?.[2];
  const excerpt=section&&[...section.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)][record.paragraph]?.[1];
  if(!excerpt)throw new Error('Missing experience excerpt: '+record.id);
  return excerpt;
}
function experienceList(){return `<ol class="practice-records">${professional.experiences.map((r,i)=>`<li id="${e(r.id)}"><span class="practice-number" aria-hidden="true">${number(i)}</span><div class="practice-record-title"><h3><a href="${e(r.href)}">${e(r.name)}</a></h3><p class="eyebrow">${e(r.context)}</p></div><div class="practice-record-copy"><p>${experienceExcerpt(r)}</p><a class="text-link" href="${e(r.href)}">${e(r.linkLabel)} <span aria-hidden="true">↗</span></a></div></li>`).join('')}</ol>`;}
export function professionalIndex(){
  const c=professional.featured;
  const source=extractProfessional(read(c.source));
  const deck=source.sections.find(s=>s.id==='scale').body.match(/<p>([\s\S]*?)<\/p>/g)[1];
  return page({title:professional.title+' | Jared Goldberg',description:professional.introduction,path:'/work/',body:`
    <header class="professional-intro wrap" id="overview"><p class="eyebrow">Professional practice</p><div class="professional-intro-grid"><h1>${e(professional.title)}</h1><div class="stack"><p class="professional-deck">${e(professional.introduction)}</p><p>From a family wholesale business to a decade in China, then inside Loblaw, Walmart, and Canadian Tire: I’ve worked where media, merchandising, and operations meet.</p><a class="text-link" href="#experience">Explore the experience <span aria-hidden="true">↓</span></a></div></div></header>
    <section class="professional-feature wrap" aria-labelledby="featured-case-title"><a class="professional-feature-image" href="${c.path}" aria-label="Read the China case study">${image(c.hero,{eager:true})}</a><div class="professional-feature-copy stack"><p class="eyebrow">Selected case study · China</p><h2 id="featured-case-title"><a href="${c.path}">${e(c.title)}</a></h2>${deck}<a class="text-link" href="${c.path}">Read the case study <span aria-hidden="true">↗</span></a></div><p class="professional-feature-caption">${e(c.hero.caption)}</p></section>
    <section class="professional-collection wrap" id="experience" aria-labelledby="experience-title">${sectionHeading('The thread through it all',{id:'experience-title',action:{href:'/about/',label:'About Jared'}})}${experienceList()}<details class="professional-background"><summary>How I learned to read organizations</summary><div class="professional-background-grid"><div class="case-prose">${extractProfessional(read('work/index.html')).sections[0].body}</div></div></details></section>${contact()}`});
}
export function professionalCase(source,record=professional.featured){
  const extracted=extractProfessional(source);
  const sections=record.sections.map(spec=>{const found=extracted.sections.find(s=>s.id===spec.id);if(!found)throw new Error('Missing case section: '+spec.id);return {...found,...spec,heading:spec.heading||found.heading};});
  if(sections.length!==extracted.sections.length||sections.some((section,i)=>section.id!==extracted.sections[i].id))throw new Error('Unmapped professional source section');
  const next=extracted.continuation||record.next;
  const body=`<article class="professional-case${record.kind==='account'?' professional-case--account':''}">
    <header class="case-hero wrap"><a class="text-link" href="/work/">Professional practice <span aria-hidden="true">↗</span></a><p class="eyebrow">${e(record.eyebrow)}</p><h1>${e(record.title)}</h1><dl class="case-context">${record.context.map(x=>`<div><dt>${e(x.label)}</dt><dd>${e(x.value)}</dd></div>`).join('')}</dl>${record.hero?`<figure class="case-hero-image">${image(record.hero,{eager:true})}${record.hero.caption?`<figcaption>${e(record.hero.caption)}</figcaption>`:''}</figure>`:''}</header>
    <nav class="case-index wrap" aria-label="${record.kind==='account'?'Account sections':'Case study sections'}">${sections.map((s,i)=>`<a href="#${e(s.id)}"><span aria-hidden="true">${number(i)}</span> ${e(s.label)}</a>`).join('')}</nav>
    ${sections.map((s,i)=>`<section class="case-section${s.emphasis?' case-section--emphasis':''}" id="${e(s.id)}" aria-labelledby="case-title-${e(s.id)}"><div class="case-section-grid wrap"><div class="case-section-heading"><p class="eyebrow"><span aria-hidden="true">${number(i)} / </span>${e(s.label)}</p><h2 id="case-title-${e(s.id)}">${e(s.heading)}</h2></div><div class="case-prose">${s.body}</div></div></section>`).join('')}
    </article>
    ${next?`<section class="case-next wrap"${extracted.continuation?' id="next"':''} aria-labelledby="case-next-title"><p class="eyebrow">Continue through the practice</p><h2 id="case-next-title"><a href="${e(next.href)}">${e(next.title)} <span aria-hidden="true">↗</span></a></h2><a class="text-link" href="/work/#experience">All five experiences</a></section>`:''}
    ${professionalNavigation(record,extracted.siteNavigation)}
    ${record.relatedProjects?.length?projectGrid({ids:record.relatedProjects,focused:record.relatedProjects.length===1}):''}
    ${record.relatedWriting?.length?essayGrid(record.relatedWriting.map(essayEntry),{illustrated:record.illustratedWriting===true}):''}${contact()}`;
  return page({title:extracted.sections[0].heading+' | Jared Goldberg',path:record.path,body,originalMetadata:extracted.metadata});
}

// Cross-account navigation replaces the repeated legacy directory while retaining its fragment.
export function professionalNavigation(record,hasHistoricalAnchor=false){
 const accounts=[professional.featured,...professional.accounts];
 return `<nav class="case-navigation wrap"${hasHistoricalAnchor?' id="adventure"':''} aria-label="Professional accounts"><p class="eyebrow">Across the practice</p><div><a href="/work/">Professional portfolio</a>${accounts.map(account=>`<a href="${e(account.path)}"${account.id===record.id?' aria-current="page"':''}>${e(professional.experiences.find(x=>x.id===account.id).name)}</a>`).join('')}<a href="/about/">About Jared</a></div></nav>`;
}
