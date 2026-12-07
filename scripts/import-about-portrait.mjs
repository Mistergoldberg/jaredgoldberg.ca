// Explicit, reversible derivative generation; the tracked portrait original is read-only.
import sharp from 'sharp';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const source='assets/jared-profile.png',files=[];
const hash=b=>createHash('sha256').update(b).digest('hex');
await mkdir('assets/about',{recursive:true});
for(const width of [360,600]){
 const asset=`assets/about/jared-profile-${width}.webp`;
 const bytes=await sharp(source).resize({width,withoutEnlargement:true}).webp({quality:85,effort:6}).toBuffer();
 await writeFile(asset,bytes);files.push({asset,width,height:width,bytes:bytes.length,sha256:hash(bytes)});
}
await writeFile('src/content/about-assets.json',JSON.stringify({source,sourceSHA256:hash(await readFile(source)),crop:false,enlarge:false,files},null,2)+'\n');
