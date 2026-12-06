import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {matchCollection} from './editorial-image-matching.mjs';
const manifest=JSON.parse(await readFile('src/content/image-associations.json','utf8'));
const guide=JSON.parse(await readFile('src/content/field-guide.json','utf8'));
const library=process.env.JG_IMAGE_LIBRARY||manifest.library;
const report=matchCollection(guide.essays,manifest.selections,(await readdir(library)).filter(f=>!f.startsWith('.')));
if(report.missing.length||report.duplicates.length)throw new Error('Resolve missing/duplicate image titles before importing: '+JSON.stringify(report));
const hash=b=>createHash('sha256').update(b).digest('hex');
await mkdir('assets/field-guide/confirmed',{recursive:true});
for(const match of report.matches){
 const s=manifest.selections.find(s=>s.essay===match.essay),bytes=await readFile(join(library,match.source));
 const meta=await sharp(bytes).metadata();
 Object.assign(s,{source:match.source,sourceSHA256:hash(bytes),originalWidth:meta.width,originalHeight:meta.height,association:'title-matched',editorialConfirmation:'user-confirmed',evidence:'User designated Hero-Image-Collection as authoritative on 2026-12-06. '+s.titleMatchEvidence,imageId:'hero-'+s.essay});
 s.derivatives=[];
 // No crop and no enlargement; small PDF extracts retain their native resolution.
 for(const width of [...new Set([480,800,1200,1600].map(w=>Math.min(w,meta.width)))].sort((a,b)=>a-b)){
  const asset=`assets/field-guide/confirmed/${s.essay}-${width}.webp`;
  const result=await sharp(bytes).rotate().resize({width,withoutEnlargement:true}).webp({quality:85,effort:6}).toBuffer({resolveWithObject:true});
  await writeFile(asset,result.data);s.derivatives.push({asset,width:result.info.width,height:result.info.height,bytes:result.data.length,sha256:hash(result.data)});
 }
 const fallback=s.derivatives.find(d=>d.width>=800)||s.derivatives.at(-1);
 Object.assign(s,{asset:fallback.asset,width:fallback.width,height:fallback.height,assetSHA256:fallback.sha256});
}
manifest.collectionAudit={...report,unmatched:report.unmatched.map(source=>({source,reason:manifest.supersededSources?.find(s=>s.source===source)?.reason||'No corresponding registered essay; not assigned or published.'}))};
manifest.optimization={format:'webp',quality:85,effort:6,widths:[480,800,1200,1600],crop:false,enlarge:false,sharp:sharp.versions.sharp};
await writeFile('src/content/image-associations.json',JSON.stringify(manifest,null,2)+'\n');
const cell=s=>s.replaceAll('|','\\|');
await writeFile('docs/EDITORIAL-IMAGES.md',`# Editorial image inventory · JG-REDESIGN-02B\n\nThe user-designated Hero-Image-Collection supersedes all inferred essay imagery. All ${guide.essays.length} registered essays have one title-matched, user-confirmed association. Full source files remain untouched outside Git; optimized derivatives and hashes are tracked. Titles below remain the original website titles. Explicit published-title aliases and matching evidence are recorded in the manifest.\n\n| Essay title | Original filename | Optimized website asset (default) | Association status | Essay URL |\n|---|---|---|---|---|\n${manifest.selections.map(s=>`| ${cell(s.title)} | ${cell(s.source)} | [${s.asset.split('/').at(-1)}](../${s.asset}) | user-confirmed | [${guide.essays.find(e=>e.slug===s.essay).path}](${guide.essays.find(e=>e.slug===s.essay).url}) |`).join('\n')}\n\n## Exceptions\n\n- Missing images: ${report.missing.length}. Unresolved duplicate matches: ${report.duplicates.length}. Explicitly resolved filename collisions: ${report.resolvedDuplicates.length}.\n${manifest.collectionAudit.unmatched.map(x=>`- Unmatched: **${x.source}** — ${x.reason}`).join('\n')}\n- Supporting file: Image-Sources.csv; provenance only, not an image.\n- Shopify for Youth Programs is a 752 × 422 PDF-extracted source in the collection; it is not upscaled. Maiden Voyage uses the newly designated 1280px source; the older extract is superseded.\n\n## Delivery\n\nWebP derivatives at 480, 800, 1200 and 1600 pixels where the original permits; smaller originals are capped at native width. Every derivative preserves the complete composition. Cards use a contained 16:10 frame; heroes keep their intrinsic aspect ratio. All contexts resolve through the same manifest. Below-fold cards are lazy; heroes and the Field Guide feature are eager/high-priority.\n\nNormal builds use only tracked assets. Explicit re-import: npm ci, then npm run assets:editorial (optional JG_IMAGE_LIBRARY override), then npm run audit:editorial. Re-import fails before writing if title matches are missing or duplicated.\n`);
console.log(JSON.stringify({matched:report.matches.length,missing:report.missing,duplicates:report.duplicates,unmatched:report.unmatched,assets:manifest.selections.reduce((n,s)=>n+s.derivatives.length,0),bytes:manifest.selections.flatMap(s=>s.derivatives).reduce((n,d)=>n+d.bytes,0)},null,2));
