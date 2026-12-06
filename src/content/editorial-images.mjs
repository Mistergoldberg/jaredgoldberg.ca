import {readFileSync} from 'node:fs';
export const imageManifest=JSON.parse(readFileSync(new URL('./image-associations.json',import.meta.url)));
const byEssay=new Map(imageManifest.selections.map(s=>[s.essay,s]));
if(byEssay.size!==imageManifest.selections.length)throw new Error('Duplicate editorial image associations');
const sizes={
 card:'(max-width: 48rem) calc(100vw - 40px), (max-width: 64rem) calc((100vw - 88px) / 2), (min-width: 90rem) 405px, calc((100vw - 176px) / 3)',
 hero:'(max-width: 48rem) calc(100vw - 40px), (min-width: 90rem) 624px, calc((100vw - 144px) / 2)',
 featured:'(max-width: 48rem) calc(100vw - 40px), (min-width: 90rem) 733px, 58vw',
 legacy:'(max-width: 48rem) calc(100vw - 40px), 800px'
};
export function essayImage(slug,context='card'){
 const s=byEssay.get(slug);
 if(!s||s.editorialConfirmation!=='user-confirmed'||!s.derivatives?.length)throw new Error('Missing authoritative essay image: '+slug);
 if(!sizes[context])throw new Error('Unknown editorial image context: '+context);
 const target=context==='card'?800:1200;
 const d=s.derivatives.find(d=>d.width>=target)||s.derivatives.at(-1);
 return {src:'/'+d.asset,width:d.width,height:d.height,alt:s.alt,srcset:s.derivatives.map(d=>`/${d.asset} ${d.width}w`).join(', '),sizes:sizes[context],essay:slug};
}
