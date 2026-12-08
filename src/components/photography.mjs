import {navigation} from '../content/editorial.mjs';
export function photographyPage(source,assets,additions){
 let html=source;
 for(const [original,derivative]of Object.entries(assets.fallbacks))html=html.replaceAll(original,derivative);
 html=html.replace(/<nav class="menu-panel__nav"[\s\S]*?<\/nav>/,`<nav class="menu-panel__nav" aria-label="Primary"><ul class="menu-panel__links">${[{label:'Home',href:'/'},...navigation].map(n=>`<li><a class="menu-panel__link" href="${n.href}"><span class="menu-panel__text">${n.label}</span></a></li>`).join('')}</ul></nav>`);
 html=html.replace(/<button\s+class="menu-trigger type-nav"[\s\S]*?<\/button>/,'<button class="portfolio-menu-trigger" type="button" data-menu-toggle aria-label="Jared Goldberg, open navigation" aria-controls="site-menu-panel" aria-expanded="false"><span class="portfolio-menu-wordmark">jaredgoldberg<span>.ca</span></span><svg class="portfolio-menu-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M2 5h20M2 12h20M2 19h20"/></svg></button>');
 html=html.replace(', maximum-scale=1, user-scalable=no','').replace(' data-zoom-lock="true"','');
 html=html.replace(/(<main[^>]*>)/,'$1<h1 class="u-sr-only">Behind the Camera</h1>');
 html=html.replace('data-stage-progress aria-live="polite"','data-stage-progress aria-live="off"');
 html=html.replace('<div class="project-stage__pagination','<p class="u-sr-only" data-photo-status role="status" aria-live="polite"></p><div class="project-stage__pagination');
 html=html.replace('../assets/js/navigation.js','../assets/js/photography-navigation.js').replace('../assets/js/main.js?v=20260410a','../assets/js/photography-stage.js');
 html=html.replace('</head>','<link rel="stylesheet" href="/assets/css/photography-navigation.css"></head>');
 // Extend every source set, including the initial picture and all lazy slide plans.
 html=html.replace(/(srcset=")(dist\/(landscape|portrait)\/image-(\d+)-[^"]+)(")/g,(whole,start,values,orientation,id,end)=>{
  const format=values.includes('.avif')?'avif':'webp';
  const more=additions.files.filter(f=>f.output.startsWith(`/photography/dist/${orientation}/image-${id}-`)&&f.format===format);
  return start+values+more.map(f=>`, ${f.output.replace('/photography/','')} ${f.width}w`).join('')+end;
 });
 html=html.replace(/(data-slide-id="photo-(\d+)")/g,(whole,attr,id)=>{
  const f=assets.files.find(f=>f.output.includes(`/portrait/image-${id}-`));
  return attr+` data-photo-portrait-ratio="${f.width/f.height}"`;
 });
 return html;
}
