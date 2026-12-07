import {essayImage} from '../content/editorial-images.mjs';
import {readFileSync} from 'node:fs';
import {navigation, writing, contactCopy} from '../content/editorial.mjs';
export const projects=JSON.parse(readFileSync(new URL('../content/projects.json',import.meta.url)));
export const escapeHTML = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const e=escapeHTML;
export function header(currentPath='/') {
  return `<a class="skip" href="#main">Skip to content</a><header class="site-header wrap"><a class="wordmark" href="/" aria-label="Jared Goldberg, home">jaredgoldberg<span>.ca</span></a><nav class="site-nav" aria-label="Main navigation">${navigation.map(n=>`<a href="${n.href}"${currentPath.startsWith(n.href)&&n.href!=='/#projects'?` aria-current="${currentPath===n.href?'page':'location'}"`:''}>${n.label}</a>`).join('')}</nav></header>`;
}
export function footer() {
  return `<footer class="wrap"><p>© 2026 Jared Goldberg</p><div><a href="https://jaredgoldberg.org/">The wider practice: jaredgoldberg.org</a><a href="#top">Back to top</a></div></footer>`;
}
export function page({title,description,path='/',body,originalMetadata='',scripts=[],navigationPath=path}) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>${e(title)}</title>${originalMetadata || `<meta name="description" content="${e(description)}"><link rel="canonical" href="https://jaredgoldberg.ca${path}">`}<link rel="icon" href="/assets/favicon-32.png"><link rel="stylesheet" href="/assets/css/redesign.css">${scripts.map(src=>`<script src="${e(src)}" defer></script>`).join('')}</head><body class="editorial" id="top">${header(navigationPath)}<main id="main">${body}</main>${footer()}</body></html>\n`;
}
export function sectionHeading(title,{id,subtitle,action}={}) {
  return `<div class="section-heading"><div class="section-heading-copy"><h2${id?` id="${e(id)}"`:''}>${e(title)}</h2>${subtitle?`<p>${e(subtitle)}</p>`:''}</div>${action?`<a class="text-link" href="${e(action.href)}">${e(action.label)}</a>`:''}</div>`;
}
export function image(image,{eager=false}={}) {
  return `<img src="${e(image.src)}" width="${image.width}" height="${image.height}" alt="${e(image.alt)}"${image.srcset?` srcset="${e(image.srcset)}" sizes="${e(image.sizes)}"`:""}${image.essay?` data-essay-image="${e(image.essay)}"`:""} loading="${eager?'eager':'lazy'}" decoding="async"${eager?' fetchpriority="high"':''}>`;
}
export function projectGrid({compact=false,ids=projects.map(p=>p.id),introduction,focused=false}={}) {
  const selected=ids.map(id=>{const p=projects.find(p=>p.id===id);if(!p)throw new Error(`Unknown project: ${id}`);return p;});
  return `<section class="projects wrap${compact?' projects--compact':''}${focused?' projects--focused':''}" id="projects" aria-labelledby="projects-title">${sectionHeading('Selected Projects',{id:'projects-title',subtitle:introduction||(compact?undefined:'Ideas taking shape in the world.'),action:focused?{href:'/#projects',label:'All projects'}:undefined})}<div class="project-grid layout-grid">${selected.map(p=>`<article class="project"><a class="project-link" aria-labelledby="${p.id}" href="${p.href}"><div class="project-image${p.software?' project-image--software':''}">${image(p.image)}</div><p class="eyebrow">${e(p.category)}</p><h3 id="${p.id}">${e(p.title)}</h3>${compact?'':`<div class="project-body prose">${p.paragraphs.map(t=>`<p>${e(t)}</p>`).join('')}</div>`}<span class="project-domain">${e(p.label)}</span></a></article>`).join('')}</div></section>`;
}
export function essayCard(w,{illustrated=true,imageContext='card'}={}) {
  const media=illustrated?essayImage(w.slug,imageContext):null;
  const showImage=illustrated&&media;
  const href=w.path||`/writing/${w.slug}/`;
  return `<article class="essay${showImage?' essay--illustrated':''}">${showImage?`<a class="essay-image" href="${e(href)}" aria-label="Read ${e(w.title)}">${image(media)}</a>`:''}<p class="eyebrow">${e(w.category)}</p><h3><a href="${href}">${e(w.title)}</a></h3><p>${e(w.summary)}</p><a class="text-link" href="${href}" aria-label="Read ${e(w.title)}">Read the essay</a></article>`;
}
export function essayGrid(items=writing,{illustrated=true}={}) {
  return `<section class="writing" aria-labelledby="writing-title"><div class="wrap">${sectionHeading('From the field guide',{id:'writing-title',action:{href:'/writing/',label:'All essays'}})}<div class="essay-grid layout-grid${items.length===1&&illustrated?' essay-grid--single':items.length===2?' essay-grid--pair':''}">${items.map(w=>essayCard(w,{illustrated,imageContext:items.length===1?'hero':'card'})).join('')}</div></div></section>`;
}
export function contact(heading='Need a hand?') {
  return `<section class="contact layout-contact wrap" id="contact" aria-labelledby="contact-title"><div class="stack"><p class="eyebrow">Get in touch</p><h2 id="contact-title">${e(heading)}</h2><p>${e(contactCopy)}</p></div><a class="button" href="https://calendly.com/me-mistergoldberg/30min">Start a conversation</a></section>`;
}

export function editorialFigure(media,{caption,credit,eager=false}={}) {
  return `<figure>${image(media,{eager})}${caption||credit?`<figcaption>${caption?e(caption):''}${credit?` <span class="image-credit">${e(credit)}</span>`:''}</figcaption>`:''}</figure>`;
}
