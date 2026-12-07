import {splitHeading,quietEssayHeadings} from './source-headings.mjs';
// Audit-backed source adapter. It edits no prose; unrecognized structure fails closed.
export function essayStructure(body){
 if(/<h[4-6]\b|<(?:table|img|svg|canvas|iframe|video|audio|blockquote|sup)\b/.test(body))throw new Error('Unaudited rich source structure; stop and add a source-backed adapter');
 const ids=[...body.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 if(new Set(ids).size!==ids.length)throw new Error('Duplicate source IDs');
 const used=new Set(ids),stack=[],headings=[],insertions=[];
 const tokens=/<section\b[^>]*>|<\/section>|<h([23])\b[^>]*>[\s\S]*?<\/h\1>/g;
 let major=0,minor=0;
 for(const token of body.matchAll(tokens)){
  const html=token[0];
  if(html.startsWith('<section')){stack.push(html.match(/\bid="([^"]+)"/)?.[1]||null);continue;}
  if(html==='</section>'){if(!stack.length)throw new Error('Unbalanced source sections');stack.pop();continue;}
  const level=Number(token[1]),open=html.slice(0,html.indexOf('>')+1),label=html.slice(open.length,-5);
  const explicit=open.match(/\bid="([^"]+)"/)?.[1];
  if(level===2){major++;minor=0;}else{if(!major)throw new Error('Subheading without parent h2');minor++;}
  let id=explicit||(level===2?stack.at(-1):null);
  if(!id||headings.some(h=>h.id===id)){
   id=`essay-heading-${major}${level===3?'-'+minor:''}`;
   if(used.has(id))throw new Error('Generated heading anchor collision: '+id);
   used.add(id);
   // Attribute insertion is reversible; authored h3 numbering remains untouched.
   insertions.push({at:token.index+open.length-1,text:` id="${id}" data-editorial-anchor="true"`});
  }
  headings.push({level,id,label:splitHeading(label).label,number:String(major).padStart(2,'0')});
 }
 if(stack.length)throw new Error('Unbalanced source sections');
 if(!headings.length)throw new Error('Essay has no section headings');
 let adapted=body;
 for(const insertion of insertions.reverse())adapted=adapted.slice(0,insertion.at)+insertion.text+adapted.slice(insertion.at);
 return {headings,body:quietEssayHeadings(adapted)};
}
// Retain source URI as provenance; the path is an existing published essay URL.
export function repairSourceLinks(body){
 return body.replace(/href="http:\/\/127\.0\.0\.1:5500(\/writing\/if-luck-is-structural\/)"/g,(_,path)=>`href="${path}" data-original-href="http://127.0.0.1:5500${path}"`);
}
export function restoreEssayBody(body){
 return body.replace(/<span class="heading-symbol" aria-hidden="true">([\s\S]*?)<\/span>/g,'$1')
 .replace(/ id="[^"]+" data-editorial-anchor="true"/g,'')
 .replace(/href="[^"]+" data-original-href="([^"]+)"/g,'href="$1"');
}
