/* 03C evolution of the recovered gallery; original retained in original/photography-gallery.js. */
(() => {
 'use strict';
 const mobile=matchMedia('(max-width: 47.99rem) and (orientation: portrait)');
 const stage=document.querySelector('[data-hero]');if(!stage)return;
 const slides=[...stage.querySelectorAll('[data-hero-slide]')];
 const plans=slides.map(slide=>({
  fallback:slide.dataset.photoFallback,alt:slide.dataset.photoAlt||'Still photograph',
  landscapeAvif:slide.dataset.photoLandscapeAvifSrcset,landscapeWebp:slide.dataset.photoLandscapeWebpSrcset,
  portraitAvif:slide.dataset.photoPortraitAvifSrcset,portraitWebp:slide.dataset.photoPortraitWebpSrcset,
  portraitRatio:Number(slide.dataset.photoPortraitRatio)||9/16
 }));
 const pictures=new Map();let active=0,previewPlan=null;
 function size(plan,box,portrait){return Math.ceil(Math.max(box.width,box.height*(portrait?plan.portraitRatio:16/9)))+'px';}
 function configure(picture,plan,box){
  const sets=[['image/avif',mobile.media,plan.portraitAvif,true],['image/webp',mobile.media,plan.portraitWebp,true],['image/avif','',plan.landscapeAvif,false],['image/webp','',plan.landscapeWebp,false]];
  for(let i=0;i<sets.length;i++){
   const[type,media,srcset,portrait]=sets[i];let source=picture.querySelectorAll('source')[i];
   if(!source){source=document.createElement('source');picture.insertBefore(source,picture.querySelector('img'));}
   source.type=type;source.media=media;source.sizes=size(plan,box,portrait);if(source.srcset!==srcset)source.srcset=srcset;
  }
  const image=picture.querySelector('img');image.sizes=size(plan,box,mobile.matches);image.alt=plan.alt;
  const fallbackSet=mobile.matches?plan.portraitWebp:plan.landscapeWebp;
  if(image.srcset!==fallbackSet)image.srcset=fallbackSet;
  if(image.getAttribute('src')!==plan.fallback)image.setAttribute('src',plan.fallback);
 }
 function render(index,eager=false){
  index=(index+slides.length)%slides.length;let picture=pictures.get(index);
  if(!picture){picture=document.createElement('picture');picture.dataset.photoPicture='';picture.append(document.createElement('img'));pictures.set(index,picture);configure(picture,plans[index],stage.getBoundingClientRect());slides[index].querySelector('.project-slide__media').replaceChildren(picture);}
  const image=picture.querySelector('img');image.loading=eager?'eager':'lazy';image.decoding='async';image.fetchPriority=eager?'high':'low';configure(picture,plans[index],stage.getBoundingClientRect());return image;
 }
 function preview(slide,image){
  const index=slides.indexOf(slide);if(index<0)return;previewPlan=plans[index];
  let picture=image.parentElement;
  if(picture.tagName!=='PICTURE'){picture=document.createElement('picture');image.replaceWith(picture);picture.append(image);}
  configure(picture,previewPlan,stage.querySelector('[data-hero-next]').getBoundingClientRect());image.alt='';image.loading='eager';image.decoding='async';image.fetchPriority='low';image.hidden=false;image.removeAttribute('aria-hidden');
 }
 async function prepare(index){const image=render(index,true);await image.decode();image.dataset.decodedSource=image.currentSrc;return image;}
 function resize(){for(const [index,picture]of pictures)configure(picture,plans[index],stage.getBoundingClientRect());const image=stage.querySelector('[data-hero-preview-image]');if(previewPlan&&image.parentElement.tagName==='PICTURE'){configure(image.parentElement,previewPlan,stage.querySelector('[data-hero-next]').getBoundingClientRect());image.alt='';}}
 window.PhotographyImages={preview,prepare};
 const initial=slides.findIndex(s=>s.dataset.slideId===stage.dataset.heroInitialSlideId);active=initial>=0?initial:0;
 // Only the active and adjacent slides are hydrated; never eager-load the collection.
 const hydrate=index=>{render(index,true);render(index+1);render(index-1);};
 hydrate(active);preview(slides[(active+1)%slides.length],stage.querySelector('[data-hero-preview-image]'));
 stage.addEventListener('hero:slidechange',event=>{active=event.detail.activeIndex;hydrate(active);});
 new ResizeObserver(resize).observe(stage);mobile.addEventListener('change',resize);
 window.__pageImageSetupPromise=prepare(active).catch(()=>{});
})();
