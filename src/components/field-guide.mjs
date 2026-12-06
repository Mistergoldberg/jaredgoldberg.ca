import {essayImage,imageManifest} from '../content/editorial-images.mjs';
import {writing as selections} from '../content/editorial.mjs';
import {readFileSync} from 'node:fs';
import {page,image,essayCard,sectionHeading,contact,escapeHTML as e} from './editorial.mjs';
export const guide=JSON.parse(readFileSync(new URL('../content/field-guide.json',import.meta.url)));
export const associations=imageManifest.selections;
export function essayEntry(slug){
 const essay=guide.essays.find(w=>w.slug===slug);if(!essay)throw new Error('Unknown essay: '+slug);
 return {...essay,category:essay.editorialCategory||guide.arcs.find(a=>a.id===essay.arcId).title,summary:essay.description||essay.introductoryParagraph,image:essayImage(slug)};
}
function arcList(){return guide.arcs.map(arc=>`<details class="investigation" id="${arc.id}"><summary><span>${e(arc.title)}</span><span class="investigation-count">${arc.slugs.length} essays</span></summary><div class="investigation-body"><p>${e(arc.subtitle)}</p><ol>${arc.slugs.map(slug=>`<li><a href="${essayEntry(slug).path}">${e(essayEntry(slug).title)}</a>${essayEntry(slug).placementStatus==='proposed'?' <span class="eyebrow">Proposed placement</span>':''}</li>`).join('')}</ol></div></details>`).join('');}
export function fieldGuidePage(){
 const featured=essayEntry(guide.featuredSlug);
 const selected=guide.selectedSlugs.map(essayEntry);
 const body=`<section class="guide-introduction wrap"><p class="eyebrow">Writing · ${guide.essays.length} essays</p><h1>THE FIELD GUIDE</h1><div class="guide-introduction-bottom"><p>${e(guide.indexIntroduction)}</p><nav aria-label="Field Guide sections"><a href="#investigations">The investigations</a><a href="#archive">Browse all essays</a></nav></div></section>
 <section class="guide-feature wrap" aria-labelledby="featured-title"><a class="guide-feature-image" href="${featured.path}" aria-label="Read ${e(featured.title)}">${image(essayImage(featured.slug,'featured'),{eager:true})}</a><div class="guide-feature-copy stack"><p class="eyebrow">Featured essay · Education &amp; opportunity</p><h2 id="featured-title"><a href="${featured.path}">${e(featured.title)}</a></h2><p>${e(selections.find(w=>w.slug===featured.slug)?.summary||featured.summary)}</p><p class="guide-feature-series"><a href="#${featured.arcId}">${e(featured.category)}</a></p><a class="text-link" href="${featured.path}">Read the essay</a></div></section>
 <section class="guide-selected wrap" aria-labelledby="selected-writing-title">${sectionHeading('Different ways in',{id:'selected-writing-title'})}<div class="essay-grid layout-grid">${selected.map(w=>essayCard(w)).join('')}</div></section>
 <section class="guide-investigations" id="investigations" aria-labelledby="investigations-title"><div class="wrap"><div class="guide-series-heading"><div><p class="eyebrow">Read as a series</p><h2 id="investigations-title">The investigations</h2></div><p>${e(guide.seriesTitle)}</p></div>${arcList()}<a class="text-link guide-foreword-link" href="/writing/foreword/">When Systems Rhyme: read the foreword</a></div></section>
 <section class="guide-archive wrap" id="archive" aria-labelledby="archive-title">${sectionHeading('The complete collection',{id:'archive-title',subtitle:'Browse by theme, or follow the original reading order.'})}<div class="theme-filters" aria-label="Filter essays by theme" role="group" hidden><button type="button" data-theme="all" aria-pressed="true">All essays <span>${guide.essays.length}</span></button>${guide.themes.map(t=>`<button type="button" data-theme="${t.id}" aria-pressed="false">${e(t.label)} <span>${t.slugs.length}</span></button>`).join('')}</div><p class="archive-status" role="status" aria-live="polite" aria-atomic="true">${guide.essays.length} essays</p><ol class="archive-list">${guide.essays.map(w=>`<li data-themes="${w.themes.join(' ')}"><a href="${w.path}"><span class="archive-context">${e(guide.arcs.find(a=>a.id===w.arcId).title.split(' — ')[0])} · ${w.placementStatus==='proposed'?'Proposed placement':w.orderWithinArc+' of '+guide.arcs.find(a=>a.id===w.arcId).slugs.length}</span><span class="archive-title">${e(w.title)}</span>${w.datePublished?`<time datetime="${w.datePublished}">${new Date(w.datePublished+'T12:00:00Z').toLocaleDateString('en-CA',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}</time>`:''}</a></li>`).join('')}</ol><noscript><p>All essays are listed in their original series order. Theme filtering is available when JavaScript is enabled.</p></noscript></section>${contact()}`;
 return page({title:'The Field Guide | Jared Goldberg',description:guide.indexIntroduction,path:'/writing/',body,scripts:['/assets/js/field-guide.js']});
}
export function forewordPage(source){
 const main=source.match(/<main class="wiki-main">([\s\S]*?)<\/main>/)[1];
 const sections=[...main.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)].map(m=>m[0]).filter(s=>!/<div class="section-title">[^<]*Arc /.test(s));
 // Preserve all non-arc index prose, including foreword and original introduction.
 const body=sections.join('\n').replace(/href="([^"/]+)\/"/g,'href="/writing/$1/"');
 return page({title:'When Systems Rhyme | Jared Goldberg',description:'The original introduction and foreword to the Field Guide.',path:'/writing/foreword/',body:`<section class="wrap guide-introduction"><p class="eyebrow">From the field guide</p><h1>When Systems Rhyme</h1><a class="text-link" href="/writing/">Back to the Field Guide</a></section><div class="wrap foreword-reading essay-body">${body}</div>${contact()}`});
}
