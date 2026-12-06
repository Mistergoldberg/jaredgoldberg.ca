import {extname} from 'node:path';
export const imageFile = name => /\.(png|jpe?g|webp|avif)$/i.test(name);
export const normalizeTitle = value => value.normalize('NFKC').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]/gu,'');
// Exact normalized titles or explicitly documented aliases only; never fuzzy matching.
export function matchCollection(essays,selections,files){
 const images=files.filter(imageFile),used=new Set(),matches=[],missing=[],duplicates=[];
 for(const essay of essays){
  const selection=selections.find(s=>s.essay===essay.slug);
  const names=[essay.title,...(selection?.titleAliases||[])].map(normalizeTitle);
  const candidates=images.filter(f=>names.includes(normalizeTitle(f.slice(0,-extname(f).length))));
  if(!candidates.length)missing.push(essay.slug);
  else if(candidates.length>1)duplicates.push({essay:essay.slug,files:candidates});
  else {matches.push({essay:essay.slug,source:candidates[0]});used.add(candidates[0]);}
 }
 for(const source of used){const same=matches.filter(m=>m.source===source);if(same.length>1)duplicates.push({source,essays:same.map(m=>m.essay)});}
 return {matches,missing,duplicates,unmatched:images.filter(f=>!used.has(f)),supportingFiles:files.filter(f=>!imageFile(f))};
}
