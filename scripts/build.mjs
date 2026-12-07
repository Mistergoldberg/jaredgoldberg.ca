import {readFile,writeFile,mkdir,rm,cp,access,open} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {buildConfig} from './build-config.mjs';
import {finalizeRelease} from './release-artifact.mjs';
import {imageManifest} from '../src/content/editorial-images.mjs';
import {fieldGuidePage,forewordPage,guide,essayEntry} from '../src/components/field-guide.mjs';
import {photographyPage} from '../src/components/photography.mjs';
import {contactPage} from '../src/components/contact.mjs';
import {aboutPage} from '../src/components/about.mjs';
import {professionalIndex,professionalCase,professional} from '../src/components/professional.mjs';
import {page,projectGrid,essayGrid,essayCard,contact} from '../src/components/editorial.mjs';
import {essayPage,addLegacyEssayHero} from '../src/components/essay.mjs';
import {writing,navigation} from '../src/content/editorial.mjs';
const root=resolve(new URL('..',import.meta.url).pathname);
const config=buildConfig();
export const output=resolve(root,config.output);
const read=p=>readFile(resolve(root,p),'utf8');
async function put(path,text){
  const target=resolve(output,path);
  if(path.endsWith('.html')&&!['landing-prototype.html','design-system.html'].includes(path)){
    text=text.replace(/<link\b[^>]*>/g,tag=>/rel="(?:icon|apple-touch-icon)"/.test(tag)?tag.replace(/assets\/((?:favicon-\d+|apple-touch-icon)\.png)/g,'assets/favicon/$1'):tag);
  }
  await mkdir(dirname(target),{recursive:true});await writeFile(target,text);
}
function restrictIndexing(html){return html.replace(/<meta\s+name=["']robots["'][^>]*>/gi,'').replace(/<head>/i,'<head><meta name="robots" content="noindex, nofollow">');}
export async function build(){
  const lockPath=resolve(root,'.build.lock');
  let lock;
  try{lock=await open(lockPath,'wx');}catch{throw new Error('Another build is running. Wait for it to finish; remove .build.lock only after a crashed build.');}
  try{
  if(config.environment!=='preview'){await rm(resolve(output,'../artifact-manifest.json'),{force:true});await rm(resolve(output,'../seo-report.json'),{force:true});}
  await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
  // Copy the known static site, not repository files, secrets, or deployment configuration.
  const baseline=JSON.parse(await read('src/content/publication-baseline.json'));
  for(const file of [...baseline.files,...baseline.referenceAssets])if(createHash('sha256').update(await readFile(resolve(root,file.path))).digest('hex')!==file.sha256)throw new Error('Publication baseline changed: '+file.path);
  const published=baseline.files.map(file=>file.path);
  for(const file of published){await mkdir(dirname(resolve(output,file)),{recursive:true});await cp(resolve(root,file),resolve(output,file));if(file.endsWith('.html'))await put(file,restrictIndexing(await read(file)));}
  // Fresh favicon URLs avoid stale browser/CDN caches; keep the original baseline assets intact.
  for(const name of ['favicon-16.png','favicon-32.png','favicon-48.png','favicon-192.png','favicon-512.png','apple-touch-icon.png']){
    await put(`assets/favicon/${name}`,await readFile(resolve(root,'src/assets/favicon',name)));
  }
  await cp(resolve(root,'assets/landing-prototype'),resolve(output,'assets/landing-prototype'),{recursive:true});
  // Frozen reference remains directly previewable, with its original stylesheet/assets.
  await put('landing-prototype.html',await read('landing-prototype.html'));
  await put('assets/css/editorial-system.css',await read('assets/css/editorial-system.css'));
  await put('design-system.html',await read('design-system.html'));
  await put('assets/css/redesign.css',(await read('src/styles/editorial-system.css'))+'\n'+(await read('src/styles/essay.css'))+'\n'+(await read('src/styles/field-guide.css'))+'\n'+(await read('src/styles/professional.css'))+'\n'+(await read('src/styles/editorial-images.css'))+'\n'+(await read('src/styles/about.css'))+'\n'+(await read('src/styles/contact.css')));
  // Validate all tracked derivatives before using the authoritative image manifest.
  for(const selection of imageManifest.selections)for(const d of selection.derivatives){
    if(createHash('sha256').update(await readFile(resolve(root,d.asset))).digest('hex')!==d.sha256)throw new Error('Editorial asset checksum changed: '+d.asset);
  }
  await put('assets/css/editorial-images.css',await read('src/styles/editorial-images.css'));
  await put('assets/Jared-Profile-4-3.jpg',await readFile(resolve(root,'Jared-Profile-4-3.jpg')));
  const home=(await read('src/content/home-intro.html'))+projectGrid()+(await read('src/content/practice.html'))+essayGrid()+contact('Need a hand?');
  await put('index.html',page({title:'Jared Goldberg — Selected work & ideas',description:'Jared Goldberg is a designer, writer, and builder working across education, art, software, and photography.',body:home}));
  const migration=JSON.parse(await read('src/content/essay-migration.json'));
  for(const entry of guide.essays){
    const source=await read(entry.source);
    const selection=writing.find(w=>w.slug===entry.slug);
    await put(entry.source,migration.activeSlugs.includes(entry.slug)
      ?essayPage(source,{...essayEntry(entry.slug),...selection,category:selection?.category||entry.editorialCategory||entry.originalCategory||'From the field guide'})
      :restrictIndexing(addLegacyEssayHero(source,entry.slug)));
  }
  await put('writing/index.html',fieldGuidePage());
  await put('writing/foreword/index.html',forewordPage(await read('writing/index.html')));
  await put('contact/index.html',contactPage(await read('contact/index.html'),{mode:config.contact}));
  await put('assets/js/contact.js',await read('src/scripts/contact.js'));
  await put('about/index.html',aboutPage(await read('about/index.html')));
  const aboutAssets=JSON.parse(await read('src/content/about-assets.json'));
  for(const asset of aboutAssets.files){
    const bytes=await readFile(resolve(root,asset.asset));
    if(createHash('sha256').update(bytes).digest('hex')!==asset.sha256)throw new Error('About portrait checksum changed: '+asset.asset);
    await put(asset.asset,bytes);
  }
  await put('work/index.html',professionalIndex());
  for(const account of [professional.featured,...professional.accounts])await put(account.path.slice(1),professionalCase(await read(account.source),account));
  await put('assets/js/field-guide.js',await read('src/scripts/field-guide.js'));
  await cp(resolve(root,'assets/field-guide'),resolve(output,'assets/field-guide'),{recursive:true});
  // Curated, tracked gallery bundle; no dependency on the original untracked workspace.
  const galleryAssets=JSON.parse(await read('src/content/photography-assets.json'));
  const galleryAdditions=JSON.parse(await read('src/content/photography-high-resolution.json'));
  for(const file of [...galleryAssets.files,...galleryAdditions.files]){
    const bytes=await readFile(resolve(root,file.asset));
    if(createHash('sha256').update(bytes).digest('hex')!==file.sha256)throw new Error('Gallery asset checksum changed: '+file.asset);
    await put(file.output.slice(1),bytes);
  }
  const gallery=photographyPage(restrictIndexing(await read('src/legacy/photography/index.html')),galleryAssets,galleryAdditions);
  await put('photography/index.html',gallery);
  await put('assets/css/photography-navigation.css',await read('src/styles/photography-navigation.css'));
  await put('assets/js/photography-gallery.js',await read('src/legacy/photography-gallery.js'));
  for(const name of ['photography-stage','photography-navigation'])await put(`assets/js/${name}.js`,await read(`src/legacy/${name}.js`));
  // Review-only asset contact sheets. Never linked from product navigation.
  await cp(resolve(root,'docs/review/image-library'),resolve(output,'review/images'),{recursive:true});
  await put('review/images/index.html',page({title:'Authoritative editorial imagery · 02B',path:'/review/images/',body:`<section class="wrap guide-introduction"><h1>Editorial image inventory</h1><p>${guide.essays.length} user-confirmed title matches. Original source files remain unchanged.</p><div class="essay-grid layout-grid">${guide.essays.map(w=>essayCard(essayEntry(w.slug))).join('')}</div></section>`}));
  // Do not send development traffic into production analytics. Only generated copies change.
  for(const name of ['wiki.js','analytics-placeholders.js']){
    const file=`assets/js/${name}`;
    let script=(await read(file)).replace(/function ensureAnalytics\(\)\s*\{/, 'function ensureAnalytics(){ return; /* Local preview: analytics disabled. */');
    if(name==='wiki.js')script=script.replace(/function getMenuTree\(siteRoot\)\{[\s\S]*?\nfunction isCurrentLink/, `function getMenuTree(){ return ${JSON.stringify([{label:'Home',href:'/'},...navigation])}; }\nfunction isCurrentLink`);
    await put(file,script);
  }
  await put('robots.txt','User-agent: *\nDisallow: /\n');
  await put('preview.json',JSON.stringify({project:'JG-REDESIGN-01',environment:'preview',productionReady:false,photographyAvailable:true},null,2));
  if(config.environment!=='preview')await finalizeRelease({root,output,config});
  console.log(`Built ${config.environment} in ${config.output}/ (production sources unchanged).`);
  }finally{await lock.close();await rm(lockPath,{force:true});}
}
if(process.argv[1]===new URL(import.meta.url).pathname)await build();
