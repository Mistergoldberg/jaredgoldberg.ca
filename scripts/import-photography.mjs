// Explicit, curated import. Never runs as part of a normal build; originals are read-only.
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
const digest=b=>createHash('sha256').update(b).digest('hex');
const source='photography/index.html';
const html=await readFile(source,'utf8');
const refs=[...new Set(html.match(/dist\/(?:landscape|portrait)\/[^\s"<]+\.(?:avif|webp)/g))].sort();
const files=[];
for(const ref of refs){
 const original='photography/'+ref,asset='assets/photography/'+ref.slice(5);
 const bytes=await readFile(original),meta=await sharp(bytes).metadata();
 await mkdir(dirname(asset),{recursive:true});await copyFile(original,asset);
 files.push({source:original,asset,output:'/photography/'+ref,sha256:digest(bytes),bytes:bytes.length,width:meta.width,height:meta.height});
}
const fallbacks={};
for(const ref of new Set(html.match(/(?:landscape|portrait)\/image-\d+\.jpg/g))){
 const derivative='dist/'+ref.replace('.jpg',ref.startsWith('landscape')?'-1920.webp':'-1080.webp');
 if(!refs.includes(derivative))throw new Error('Fallback derivative missing: '+ref);
 fallbacks[ref]=derivative;
}
await writeFile('src/legacy/photography/index.html',html);
await writeFile('src/content/photography-assets.json',JSON.stringify({custodian:'Jared Goldberg · commercial photography collection',sourceApplication:source,sourceHTMLSHA256:digest(html),strategy:'Track only the exact runtime HTML and referenced optimized derivatives; originals and image-pipeline working directory stay external. Preserve all responsive AVIF/WebP variants. Generated preview uses the largest existing WebP as the JPEG fallback.',dependencies:['assets/css/tokens.css','assets/css/global.css','assets/css/components.css','assets/css/responsive.css','assets/js/navigation.js','assets/js/main.js','src/legacy/photography-gallery.js'],fallbacks,files},null,2)+'\n');
console.log(`Imported ${files.length} referenced derivatives (${(files.reduce((n,f)=>n+f.bytes,0)/1e6).toFixed(1)} MB); no originals or working-directory contents copied.`);
