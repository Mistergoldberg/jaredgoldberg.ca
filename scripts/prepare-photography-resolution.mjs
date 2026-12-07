// Explicit import into new tracked assets only; never writes the original workspace.
import sharp from 'sharp';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';
const rows=JSON.parse(await readFile('docs/release/evidence/03c/photography-sources.json','utf8')),files=[];
for(const row of rows){
 if(createHash('sha256').update(await readFile(row.source)).digest('hex')!==row.sha256)throw new Error('Original source changed: '+row.source);
 const orientation=row.source.includes('/landscape/')?'landscape':'portrait';
 const width=Math.min(row.width,orientation==='landscape'?2560:2160);
 if(row.derivatives.some(d=>d.width>=width))continue;
 const name=row.source.split('/').pop().replace('.jpg','');
 for(const format of ['webp','avif']){
  const asset=`assets/photography/high-resolution/${orientation}/${name}-${width}.${format}`;await mkdir(dirname(asset),{recursive:true});
  const quality=format==='webp'?82:65;
  const b=await sharp(row.source).rotate().resize({width,withoutEnlargement:true}).toColourspace('srgb').toFormat(format,{quality,effort:4}).toBuffer();
  const meta=await sharp(b).metadata();await writeFile(asset,b);
  files.push({source:row.source,sourceSHA256:row.sha256,asset,output:`/photography/dist/${orientation}/${name}-${width}.${format}`,width:meta.width,height:meta.height,format,quality,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')});
 }
}
await writeFile('src/content/photography-high-resolution.json',JSON.stringify({purpose:'03C native-resolution additions; original derivatives and sources preserved',encoder:{sharp:sharp.versions.sharp,quality:{webp:82,avif:65},effort:4,upscale:false},files},null,2)+'\n');console.log(`Prepared ${files.length} additions, ${files.reduce((n,f)=>n+f.bytes,0)} bytes`);
