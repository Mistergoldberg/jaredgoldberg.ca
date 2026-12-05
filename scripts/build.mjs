import {readFile,writeFile,mkdir,rm,cp,access,open} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {page,projectGrid,essayGrid,contact} from '../src/components/editorial.mjs';
import {essayPage} from '../src/components/essay.mjs';
import {writing,navigation} from '../src/content/editorial.mjs';
const root=resolve(new URL('..',import.meta.url).pathname);
export const output=resolve(root,'dist');
const read=p=>readFile(resolve(root,p),'utf8');
async function put(path,text){const target=resolve(output,path);await mkdir(dirname(target),{recursive:true});await writeFile(target,text);}
function restrictIndexing(html){return html.replace(/<meta\s+name=["']robots["'][^>]*>/gi,'').replace(/<head>/i,'<head><meta name="robots" content="noindex, nofollow">');}
export async function build(){
  if(process.env.BUILD_ENV && process.env.BUILD_ENV!=='preview')throw new Error('Phase 1 supports preview builds only. Production packaging requires a reviewed release implementation.');
  const lockPath=resolve(root,'.build.lock');
  let lock;
  try{lock=await open(lockPath,'wx');}catch{throw new Error('Another build is running. Wait for it to finish; remove .build.lock only after a crashed build.');}
  try{
  await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
  // Copy the known static site, not repository files, secrets, or deployment configuration.
  const published=execFileSync('git',['ls-tree','-r','--name-only','142a22f'],{cwd:root,encoding:'utf8'}).trim().split('\n').filter(p=>p.startsWith('assets/')||p.endsWith('.html')||p==='sitemap.xml');
  for(const file of published){await mkdir(dirname(resolve(output,file)),{recursive:true});await cp(resolve(root,file),resolve(output,file));if(file.endsWith('.html'))await put(file,restrictIndexing(await read(file)));}
  await cp(resolve(root,'assets/landing-prototype'),resolve(output,'assets/landing-prototype'),{recursive:true});
  // Frozen reference remains directly previewable, with its original stylesheet/assets.
  await put('landing-prototype.html',await read('landing-prototype.html'));
  await put('assets/css/editorial-system.css',await read('assets/css/editorial-system.css'));
  await put('design-system.html',await read('design-system.html'));
  await put('assets/css/redesign.css',(await read('src/styles/editorial-system.css'))+'\n'+(await read('src/styles/essay.css')));
  const home=(await read('src/content/home-intro.html'))+projectGrid()+(await read('src/content/practice.html'))+essayGrid()+contact('Need a hand?');
  await put('index.html',page({title:'Jared Goldberg — Selected work & ideas',description:'Jared Goldberg is a designer, writer, and builder working across education, art, software, and photography.',body:home}));
  const first=writing[0];
  await put(`writing/${first.slug}/index.html`,essayPage(await read(`writing/${first.slug}/index.html`),first));
  // Existing gallery is a local dependency, preserved byte-for-byte except its navigation
  // in the generated preview. Its source, image pipeline and transitions are untouched.
  let photographyAvailable=true;
  try{await access(resolve(root,'photography/index.html'));}catch{photographyAvailable=false;}
  if(photographyAvailable){
    await cp(resolve(root,'photography'),resolve(output,'photography'),{recursive:true,filter:p=>!p.split('/').includes('node_modules')});
    let gallery=restrictIndexing(await read('photography/index.html'));
    gallery=gallery.replace(/<nav class="menu-panel__nav"[\s\S]*?<\/nav>/,`<nav class="menu-panel__nav" aria-label="Primary"><ul class="menu-panel__links">${[{label:'Home',href:'/'},...navigation].map(n=>`<li><a class="menu-panel__link" href="${n.href}"><span class="menu-panel__text">${n.label}</span></a></li>`).join('')}</ul></nav>`);
    await put('photography/index.html',gallery);
    await put('assets/js/photography-gallery.js',await read('src/legacy/photography-gallery.js'));
  }else{
    throw new Error('Local photography application missing. Restore photography/ from the preserved workspace before previewing; see README.md and docs/audit/ARCHITECTURE.md.');
  }
  // Do not send development traffic into production analytics. Only generated copies change.
  for(const name of ['wiki.js','analytics-placeholders.js']){
    const file=`assets/js/${name}`;
    let script=(await read(file)).replace(/function ensureAnalytics\(\)\s*\{/, 'function ensureAnalytics(){ return; /* Local preview: analytics disabled. */');
    if(name==='wiki.js')script=script.replace(/function getMenuTree\(siteRoot\)\{[\s\S]*?\nfunction isCurrentLink/, `function getMenuTree(){ return ${JSON.stringify([{label:'Home',href:'/'},...navigation])}; }\nfunction isCurrentLink`);
    await put(file,script);
  }
  await put('robots.txt','User-agent: *\nDisallow: /\n');
  await put('preview.json',JSON.stringify({project:'JG-REDESIGN-01',environment:'preview',productionReady:false,photographyAvailable},null,2));
  console.log('Built JG-REDESIGN-01 preview in dist/ (production sources unchanged).');
  }finally{await lock.close();await rm(lockPath,{force:true});}
}
if(process.argv[1]===new URL(import.meta.url).pathname)await build();
