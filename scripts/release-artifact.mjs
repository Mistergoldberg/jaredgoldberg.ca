import {readFile,writeFile,readdir,rm,mkdir} from 'node:fs/promises';
import {resolve,relative,dirname} from 'node:path';
import {createHash} from 'node:crypto';
const metadataPattern=/<meta (?:name="(?:description|twitter:[^"]+)"|property="[^"]+")[^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g;
export async function filesIn(dir){let files=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);if(e.isSymbolicLink())throw new Error('Artifact symlink rejected: '+p);if(e.isDirectory())files.push(...await filesIn(p));else files.push(p);}return files.sort();}
export async function finalizeRelease({root,output,config}){
 const baseline=JSON.parse(await readFile(resolve(root,'src/content/publication-baseline.json'),'utf8'));
 const originals=new Set(baseline.files.filter(f=>f.path.endsWith('.html')).map(f=>f.path));
 const gallery=JSON.parse(await readFile(resolve(root,'src/content/photography-assets.json'),'utf8'));
 const galleryAdditions=JSON.parse(await readFile(resolve(root,'src/content/photography-high-resolution.json'),'utf8'));
 const galleryFiles=new Set([...gallery.files,...galleryAdditions.files].map(f=>f.output.slice(1)));
 const imageManifest=JSON.parse(await readFile(resolve(root,'src/content/image-associations.json'),'utf8'));
 const about=JSON.parse(await readFile(resolve(root,'src/content/about-assets.json'),'utf8'));
 const allowedAssets=new Set([
  ...baseline.files.filter(f=>f.path.startsWith('assets/')).map(f=>f.path),
  ...['favicon-16.png','favicon-32.png','favicon-48.png','favicon-192.png','favicon-512.png','apple-touch-icon.png'].map(name=>`assets/favicon/${name}`),
  ...baseline.referenceAssets.map(f=>f.path),...about.files.map(f=>f.asset),
  ...imageManifest.selections.flatMap(s=>s.derivatives.map(d=>d.asset)),
  'assets/Jared-Profile-4-3.jpg','assets/css/redesign.css','assets/css/editorial-images.css','assets/css/photography-navigation.css',
  'assets/js/field-guide.js','assets/js/contact.js','assets/js/photography-gallery.js','assets/js/photography-stage.js','assets/js/photography-navigation.js'
 ]);
 const publicPages=new Set([...originals,'writing/foreword/index.html','photography/index.html']);
 // Explicit public page allowlist. No review pages, prototypes, source or internal docs.
 for(const file of await filesIn(output)){
  const path=relative(output,file);
  if(!(publicPages.has(path)||galleryFiles.has(path)||allowedAssets.has(path)))await rm(file);
 }
 await rm(resolve(output,'review'),{recursive:true,force:true});
 for(const name of ['assets/css/editorial-system.css',...(config.contact==='calendly'?['assets/js/contact.js']:[])])await rm(resolve(output,name),{force:true});
 await writeFile(resolve(output,'assets/js/legacy-fragments.js'),await readFile(resolve(root,'src/scripts/legacy-fragments.js')));
 await writeFile(resolve(output,'assets/css/redesign.css'),(await readFile(resolve(output,'assets/css/redesign.css'),'utf8'))+'\n'+await readFile(resolve(root,'src/styles/contact-launch.css'),'utf8'));
 const seo=[];
 for(const path of [...publicPages].sort()){
  let html=await readFile(resolve(output,path),'utf8');
  const url=config.canonicalOrigin+'/'+path.replace(/index\.html$/,'');
  const aliases=[];
  if(originals.has(path)){
   const source=await readFile(resolve(root,path),'utf8'),head=source.match(/<head>([\s\S]*?)<\/head>/i)[1];
   html=html.replace(metadataPattern,'').replace(/<title>[\s\S]*?<\/title>/i,head.match(/<title>[\s\S]*?<\/title>/i)[0]);
   html=html.replace('</head>',(head.match(metadataPattern)||[]).join('\n')+'</head>');
   const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
   for(const [,id] of source.matchAll(/\bid="([^"]+)"/g))if(!ids.has(id)){ids.add(id);aliases.push(id);}
   for(const id of aliases){
    const anchor=`<span id="${id}" aria-hidden="true"></span>`;
    let target=/(<main\b[^>]*>)/;
    if(path==='index.html'&&id==='writing')target=/(<section class="writing")/;
    if(path==='index.html'&&id==='work')target=/(<section class="practice[^>]*>)/;
    if(path==='writing/index.html'&&/^section-[2-6]$/.test(id))target=new RegExp(`(<details class="investigation" id="arc-${Number(id.slice(-1))-1}")`);
    html=html.replace(target,match=>anchor+match);
   }
   if(path==='writing/index.html')html=html.replace('</head>','<script src="/assets/js/legacy-fragments.js" defer></script></head>');
  }else{
   const title=html.match(/<title>(.*?)<\/title>/)[1];
   const description=html.match(/<meta name="description" content="([^"]*)"/)?.[1]||title;
   if(!/<link rel="canonical"/.test(html))html=html.replace('</head>',`<link rel="canonical" href="${url}"></head>`);
   html=html.replace('</head>',`<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${config.canonicalOrigin}/assets/site-preview-icon.jpg"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,url,description})}</script></head>`);
  }
  html=html.replace(/<meta\s+name=["']robots["'][^>]*>/gi,'').replace(/<head>/i,`<head><meta name="robots" content="${config.indexable?'index, follow':'noindex, nofollow'}">`);
  // Editorial review records stay in source; do not expose review annotations in public markup.
  html=html.replace(/ data-editorial-proposal="[^"]+"/g,'').replace(' <span class="eyebrow">Proposed placement</span>','');
  // Production cache identity prevents previously cached legacy analytics code from reappearing.
  if(config.environment==='production')for(const tag of [...html.matchAll(/<(?:script|link)\b[^>]*>/g)].map(m=>m[0])){
   if(tag.startsWith('<link')&&!/rel="stylesheet"/.test(tag))continue;
   const attr=tag.match(/(?:src|href)="([^"]+)"/);if(!attr)continue;
   const assetURL=new URL(attr[1].replaceAll('&amp;','&'),url);
   if(assetURL.origin!==config.canonicalOrigin)continue;
   const bytes=await readFile(resolve(output,'.'+assetURL.pathname));
   const version=createHash('sha256').update(bytes).digest('hex').slice(0,16);
   html=html.replace(tag,tag.replace(attr[1],attr[1]+(attr[1].includes('?')?'&amp;':'?')+'release='+version));
  }
  await writeFile(resolve(output,path),html);
  seo.push({path,url,preservedOriginalMetadata:originals.has(path),historicalFragmentAliases:aliases});
 }
 // Analytics stays explicitly disabled in every 03A environment, including legacy pages.
 await writeFile(resolve(output,'robots.txt'),config.indexable?await readFile(resolve(root,'robots.txt')):'User-agent: *\nDisallow: /\n');
 const originalSitemap=await readFile(resolve(root,'sitemap.xml'),'utf8');
 const additions=seo.filter(p=>!originalSitemap.includes(`<loc>${p.url}</loc>`)).map(p=>`  <url><loc>${p.url}</loc></url>`).join('\n');
 await writeFile(resolve(output,'sitemap.xml'),originalSitemap.replace('</urlset>',additions+'\n</urlset>'));
 const artifactFiles=[];
 for(const file of await filesIn(output)){const bytes=await readFile(file);artifactFiles.push({path:relative(output,file),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});}
 // Manifest and audit stay OUTSIDE the deployable document root.
 await mkdir(dirname(output),{recursive:true});
 await writeFile(resolve(dirname(output),'artifact-manifest.json'),JSON.stringify({schema:1,sourceCommit:process.env.SOURCE_COMMIT||null,publicationBaseline:baseline.publicationCommit,environment:config.environment,config,files:artifactFiles},null,2)+'\n');
 await writeFile(resolve(dirname(output),'seo-report.json'),JSON.stringify(seo,null,2)+'\n');
}
