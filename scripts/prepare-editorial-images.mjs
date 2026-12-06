import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
import {join,relative} from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
const library=process.env.JG_IMAGE_LIBRARY||'/Users/jaredgoldberg/SynologyDrive/Linkedin Graphics';
async function walk(dir){const files=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())files.push(...await walk(p));else if(/\.(png|jpe?g|webp)$/i.test(e.name))files.push(p);}return files.sort();}
const paths=await walk(library),hash=b=>createHash('sha256').update(b).digest('hex');
const selections=JSON.parse(await readFile('src/content/image-associations.json','utf8')).selections;
await mkdir('docs/review/image-library',{recursive:true});await mkdir('assets/field-guide',{recursive:true});
let previous=[];
try{previous=JSON.parse(await readFile('docs/review/image-library/catalog.json','utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
let nextId=Math.max(0,...previous.map(i=>Number(i.id.slice(4))))+1;
const images=[];
for(const [index,path] of paths.entries()){
 const bytes=await readFile(path),meta=await sharp(bytes).metadata();
 const source=relative(library,path),selected=selections.find(s=>s.source===source);
 images.push({id:previous.find(i=>i.source===source)?.id||`IMG-${String(nextId++).padStart(3,'0')}`,source,sourceSHA256:hash(bytes),width:meta.width,height:meta.height,bytes:bytes.length,embeddedMetadataPresent:!!(meta.exif||meta.xmp||meta.iptc),associatedEssay:selected?.essay||null});
}
for(const s of selections){
 if(s.asset.startsWith('assets/field-guide/'))await sharp(join(library,s.source)).resize({width:1200,withoutEnlargement:true}).webp({quality:85}).toFile(s.asset);
 const m=await sharp(s.asset).metadata();s.width=m.width;s.height=m.height;s.originalPath=join(library,s.source);s.association??='inferred';s.editorialConfirmation??='pending';s.assetSHA256=hash(await readFile(s.asset));delete s.generate;
 s.imageId=images.find(i=>i.source===s.source).id;
}
// Review-only contact sheets: served under /review/images/ in the protected local preview.
for(let offset=0;offset<paths.length;offset+=12){
 const batch=paths.slice(offset,offset+12),tiles=[];
 for(let i=0;i<batch.length;i++){
  const thumb=await sharp(batch[i]).resize(360,220,{fit:'contain',background:'#f3f4f3'}).png().toBuffer();
  const id=images[offset+i].id;
  const label=Buffer.from(`<svg width="360" height="40"><rect width="360" height="40" fill="white"/><text x="12" y="26" font-size="18" font-family="Arial" fill="#191919">${id}${images[offset+i].associatedEssay?' · proposed match':''}</text></svg>`);
  tiles.push({input:thumb,left:(i%3)*380,top:Math.floor(i/3)*280},{input:label,left:(i%3)*380,top:Math.floor(i/3)*280+220});
 }
 await sharp({create:{width:1120,height:Math.ceil(batch.length/3)*280,channels:3,background:'#fff'}}).composite(tiles).jpeg({quality:84}).toFile(`docs/review/image-library/sheet-${Math.floor(offset/12)+1}.jpg`);
}
await writeFile('src/content/image-associations.json',JSON.stringify({library,ownership:'User-provided editorial image library; original files remain untouched.',selections},null,2)+'\n');
await writeFile('docs/review/image-library/catalog.json',JSON.stringify(images,null,2)+'\n');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
await writeFile('docs/review/image-library/index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Field Guide image review</title><style>body{font:18px/1.6 system-ui;margin:3vw;color:#191919}img{width:100%;max-width:1120px}table{border-collapse:collapse;width:100%}td,th{padding:12px;border-bottom:1px solid #ccc;text-align:left;overflow-wrap:anywhere}p{max-width:70ch}</style></head><body><h1>Field Guide image review</h1><p>All ${images.length} images are shown below. IDs map to the source catalog. Proposed associations are inferred, not confirmed publication history. No source image has been changed.</p><h2>Proposed associations</h2><table><tr><th>Image</th><th>Essay</th><th>Confidence and evidence</th></tr>${selections.map(s=>`<tr><td>${s.imageId}</td><td>${escape(s.essay)}</td><td>${s.confidence}; confirmation ${escape(s.editorialConfirmation)}. ${escape(s.evidence)}</td></tr>`).join('')}</table>${Array.from({length:Math.ceil(paths.length/12)},(_,i)=>`<h2>Contact sheet ${i+1}</h2><img src="sheet-${i+1}.jpg" alt="Contact sheet of editorial illustrations, with image IDs" loading="lazy">`).join('')}<h2>Source filenames</h2><table><tr><th>ID</th><th>Original path relative to LinkedIn Graphics</th><th>Dimensions</th></tr>${images.map(i=>`<tr><td>${i.id}</td><td>${escape(i.source)}</td><td>${i.width} × ${i.height}</td></tr>`).join('')}</table></body></html>`);
console.log(`Catalogued ${images.length} sources, generated ${Math.ceil(images.length/12)} review sheets and refreshed ${selections.filter(s=>s.asset.startsWith('assets/field-guide/')).length} selected website derivative(s).`);
