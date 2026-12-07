import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {quietEssayHeadings} from '../src/components/source-headings.mjs';
import {extractEssay} from '../src/components/essay.mjs';
import {projectGrid,projects,editorialFigure} from '../src/components/editorial.mjs';
const read=p=>readFile(p,'utf8');
const hash=b=>createHash('sha256').update(b).digest('hex');
test('frozen landing and all original published sources remain byte-identical',async()=>{
 const baseline=JSON.parse(await read('docs/audit/baseline.json'));
 for(const [path,digest] of Object.entries({...baseline.reference,...baseline.publishedFiles}))assert.equal(hash(await readFile(path)),digest,path);
});
test('essay preserves exact body markup, metadata, IDs and continuation',async()=>{
 const source=await read('writing/if-luck-is-structural/index.html');
 const essay=extractEssay(source);const generated=await read('dist/writing/if-luck-is-structural/index.html');
 assert.ok(generated.includes(quietEssayHeadings(essay.body)));assert.ok(generated.includes(essay.continuation));assert.ok(generated.includes(essay.metadata));
 assert.equal(essay.schema.datePublished,'2026-04-27');assert.equal(essay.words,642);assert.equal(essay.readingMinutes,Math.ceil(essay.words/220));
 const original=source.match(/<main class="wiki-main">([\s\S]*?)<section class="essay-footer-links/)[1].trim();
 assert.equal(essay.body,original.replace(/<h1[^>]*>[\s\S]*?<\/h1>/,''));
});
test('project selection shares data and can render a curated subset',()=>{
 const subset=projectGrid({compact:true,ids:[projects[0].id,projects[2].id]});
 assert.equal((subset.match(/<article /g)||[]).length,2);assert.ok(subset.includes('The Money Club'));assert.ok(subset.includes('Picarty'));assert.ok(!subset.includes('Duchamped'));
 assert.throws(()=>projectGrid({ids:['not-a-project']}));
});
test('preview has indexing barriers and rejects unknown build environments',async()=>{
 for(const file of ['dist/index.html','dist/writing/if-luck-is-structural/index.html','dist/photography/index.html'])assert.match(await read(file),/name="robots" content="noindex, nofollow"/);
 assert.match(await read('dist/robots.txt'),/Disallow: \//);
 assert.throws(()=>execFileSync(process.execPath,['scripts/build.mjs'],{env:{...process.env,BUILD_ENV:'unknown'},stdio:'pipe'}));
});
test('original gallery snapshot/runtime preserved; authorized navigation and resolution adapter is explicit',async()=>{
 const bundle=JSON.parse(await read('src/content/photography-assets.json'));
 let source=await read('src/legacy/photography/index.html');
 assert.equal(hash(Buffer.from(source)),bundle.sourceHTMLSHA256);
 for(const [original,derivative] of Object.entries(bundle.fallbacks))source=source.replaceAll(original,derivative);
 const built=await read('dist/photography/index.html');
 const {photographyPage}=await import('../src/components/photography.mjs');
 const expected=photographyPage(await read('src/legacy/photography/index.html'),bundle,JSON.parse(await read('src/content/photography-high-resolution.json')));
 const main=s=>s.match(/<main\b[\s\S]*?<\/main>/)[0];assert.equal(main(built),main(expected));
 assert.deepEqual([...built.matchAll(/data-slide-id="([^"]+)"/g)].map(m=>m[1]),[...source.matchAll(/data-slide-id="([^"]+)"/g)].map(m=>m[1]));
 assert.equal(hash(await readFile('src/legacy/original/photography-gallery.js')),JSON.parse(await read('src/content/publication-baseline.json')).galleryRuntime.sha256);
});

test('editorial inventory retains all 26 source titles, dates, URLs and published arc order',async()=>{
 const guide=JSON.parse(await read('src/content/field-guide.json'));const oldIndex=await read('writing/index.html');
 const registrations=JSON.parse(await read('src/content/essay-publications.json')).essays;
 const added=new Set(registrations.map(e=>e.slug));
 assert.equal(guide.essays.filter(e=>!added.has(e.slug)).length,26);assert.equal(guide.essays.length,26+registrations.length);assert.equal(guide.arcs.length,5);
 assert.deepEqual(guide.arcs.flatMap(a=>a.slugs),guide.essays.map(e=>e.slug));
 const sections=[...oldIndex.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)].map(m=>m[0]).filter(s=>/<div class="section-title">[^<]*Arc /.test(s));
 for(const [i,section] of sections.entries())assert.deepEqual([...section.matchAll(/<a href="([^"/]+)\/"/g)].map(m=>m[1]),guide.arcs[i].slugs.filter(slug=>!added.has(slug)));
 for(const essay of guide.essays){
  const source=await read(essay.source);assert.equal(hash(Buffer.from(source)),essay.sourceSHA256);
  const schema=JSON.parse(source.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(essay.datePublished,schema.datePublished);assert.equal(essay.originalCategory,schema.articleSection||null);
  assert.ok(source.includes('href="'+essay.url+'"'));
 }
});
test('curated photography bundle is complete without the original working directory',async()=>{
 const manifest=JSON.parse(await read('src/content/photography-assets.json'));
 assert.equal(manifest.files.length,240);
 for(const file of manifest.files)assert.equal(hash(await readFile(file.asset)),file.sha256,file.asset);
 const generated=await read('dist/photography/index.html');
 assert.ok(!/(?:landscape|portrait)\/image-\d+\.jpg/.test(generated));
 for(const path of Object.values(manifest.fallbacks))assert.ok(manifest.files.some(f=>f.output==='/photography/'+path));
});
test('authoritative imagery and selected-project relationships remain explicit',async()=>{
 const associations=JSON.parse(await read('src/content/image-associations.json')).selections;
 for(const image of associations){assert.equal(image.editorialConfirmation,'user-confirmed');assert.equal(image.association,'title-matched');assert.ok(image.evidence);assert.equal(hash(await readFile(image.asset)),image.assetSHA256);}
 const relationships=JSON.parse(await read('src/content/relationships.json'));
 const first=relationships.essays['if-luck-is-structural'];assert.deepEqual(first.projects,['project-money-club']);
 const built=await read('dist/writing/if-luck-is-structural/index.html');assert.ok(built.includes(first.introduction));
 assert.equal((built.match(/class="project-link"/g)||[]).length,1);
});
test('figure component supports intrinsic dimensions and escaped captions/credits',()=>{
 const html=editorialFigure({src:'/image.webp',width:1200,height:800,alt:'An illustration'},{caption:'A <caption>',credit:'Credit & source'});
 assert.match(html,/width="1200" height="800"/);assert.ok(html.includes('<figcaption>A &lt;caption&gt;'));assert.ok(html.includes('Credit &amp; source'));
});

test('quiet essay headings preserve every source byte beneath presentation wrappers',async()=>{
 const essay=extractEssay(await read('writing/if-luck-is-structural/index.html'));
 const adapted=quietEssayHeadings(essay.body);
 assert.equal(adapted.replace(/<span class="heading-symbol" aria-hidden="true">([\s\S]*?)<\/span>/g,'$1'),essay.body);
 assert.equal((adapted.match(/class="heading-symbol"/g)||[]).length,7);
});

test('professional case retains all source sections, prose and metadata; index excerpts come from sources',async()=>{
 const {extractProfessional,experienceExcerpt,professional,professionalCase}=await import('../src/components/professional.mjs');
 const source=await read(professional.featured.source);
 const original=extractProfessional(source);
 const built=await read('dist/work/china.html');
 assert.equal(original.sections.length,8);
 assert.deepEqual([...built.matchAll(/class="case-section(?: case-section--emphasis)?" id="([^"]+)"/g)].map(m=>m[1]),original.sections.map(s=>s.id));
 for(const section of original.sections)assert.ok(built.includes(section.body),section.id);
 assert.ok(built.includes(original.metadata));
 const index=await read('dist/work/index.html');
 assert.ok(index.includes(extractProfessional(await read('work/index.html')).sections[0].body));
 assert.deepEqual(professional.experiences.map(r=>r.id),['family-wholesale','china','loblaw','walmart','canadian-tire']);
 for(const record of professional.experiences){assert.ok(index.includes(experienceExcerpt(record)));assert.ok(index.includes(record.href));}
 assert.equal(professional.featured.hero.association,'inferred');
 assert.equal(professional.featured.hero.editorialConfirmation,'pending');
 assert.equal(professional.featured.hero.caption,'Commercial photography from the China years.');
 assert.ok(built.includes(projects.find(p=>p.id==='project-photography').paragraphs[0]));
 assert.throws(()=>professionalCase(source,{...professional.featured,sections:professional.featured.sections.slice(1)}),/Unmapped/);
 const withoutMedia=professionalCase(source,{...professional.featured,hero:null,relatedProjects:[],relatedWriting:[],next:null});
 assert.ok(!withoutMedia.includes('case-hero-image'));
 assert.ok(!withoutMedia.includes('id="projects"'));
 assert.ok(!withoutMedia.includes('id="writing-title"'));
 assert.ok(withoutMedia.includes('Have a problem to solve?'));
});

test('resolved prototype provenance matches the independently supplied Git blob hash',async()=>{
 assert.equal(createHash('sha1').update(Buffer.concat([Buffer.from('blob '+(await readFile('landing-prototype.html')).length+'\0'),await readFile('landing-prototype.html')])).digest('hex'),'59a3e89ac97885928a8ee17554ba1e4241503d35');
});


test('authoritative collection has exactly one image per essay and all derivative checksums are valid',async()=>{
 const {imageManifest,essayImage}=await import('../src/content/editorial-images.mjs');
 const {guide}=await import('../src/components/field-guide.mjs');
 assert.deepEqual(imageManifest.selections.map(s=>s.essay).sort(),guide.essays.map(e=>e.slug).sort());
 assert.equal(new Set(imageManifest.selections.map(s=>s.source)).size,guide.essays.length);
 assert.deepEqual(imageManifest.collectionAudit.missing,[]);
 assert.deepEqual(imageManifest.collectionAudit.duplicates,[]);
 assert.deepEqual(imageManifest.collectionAudit.unmatched.map(s=>s.source),['Maiden Voyage, The-Money-Club.Org.png']);
 for(const s of imageManifest.selections){
  assert.ok(s.alt.length>15);assert.ok(s.titleMatchEvidence);assert.match(s.sourceSHA256,/^[a-f0-9]{64}$/);
  for(const d of s.derivatives){assert.ok(d.width<=s.originalWidth);assert.ok(Math.abs(d.width/d.height-s.originalWidth/s.originalHeight)<.01);assert.equal(hash(await readFile(d.asset)),d.sha256);assert.equal(hash(await readFile('dist/'+d.asset)),d.sha256);}
  for(const context of ['card','hero','featured','legacy']){const media=essayImage(s.essay,context);assert.equal(media.essay,s.essay);assert.ok(media.srcset);assert.ok(media.sizes);}
 }
 assert.throws(()=>essayImage('not-an-essay'),/Missing authoritative/);
});

test('title matching normalizes punctuation, case, spacing and extensions but rejects ambiguity',async()=>{
 const {matchCollection}=await import('../scripts/editorial-image-matching.mjs');
 const essays=[{slug:'one',title:'A Title: Why?'}],selections=[{essay:'one'}];
 assert.deepEqual(matchCollection(essays,selections,['a TITLE - why.PNG']).matches,[{essay:'one',source:'a TITLE - why.PNG'}]);
 assert.equal(matchCollection(essays,selections,['A Title Why.png','a title why.jpg']).duplicates.length,1);
 assert.deepEqual(matchCollection(essays,selections,['A Similar Title.png']).missing,['one']);
 assert.equal(matchCollection([...essays,{slug:'two',title:'A Title Why'}],selections,['A Title Why.png']).duplicates.length,1);
});

test('every shared illustrated card links its image, title and read action to the same essay',async()=>{
 const {essayCard}=await import('../src/components/editorial.mjs');
 const {guide,essayEntry}=await import('../src/components/field-guide.mjs');
 for(const entry of guide.essays){
  const html=essayCard({...essayEntry(entry.slug),image:{src:'/incorrect.webp'}});
  assert.equal((html.match(new RegExp(`href="${entry.path}"`,'g'))||[]).length,3);
  assert.match(html,/<a class="essay-image"[^>]+aria-label="Read /);
  assert.ok(html.includes(`data-essay-image="${entry.slug}"`));assert.ok(!html.includes('incorrect.webp'));
  const plain=essayCard(essayEntry(entry.slug),{illustrated:false});assert.ok(!plain.includes('<img'));assert.ok(!plain.includes('essay-image'));
 }
});

test('unapproved migration fallback preserves source main and metadata',async()=>{
 const {guide}=await import('../src/components/field-guide.mjs');
 const main=s=>s.match(/<main class="wiki-main">[\s\S]*?<\/main>/)[0];
 const {addLegacyEssayHero}=await import('../src/components/essay.mjs');
 for(const e of guide.essays.slice(0,1)){
  const source=await read(e.source),built=addLegacyEssayHero(source,e.slug);
  assert.equal((built.match(/class="legacy-essay-hero"/g)||[]).length,1);
  assert.equal(main(built).replace(/<figure class="legacy-essay-hero">[\s\S]*?<\/figure>/,''),main(source));
  for(const metadata of source.match(/<meta (?:name="(?:description|twitter:[^"]+)"|property="[^"]+")[^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g)||[])assert.ok(built.includes(metadata));
  assert.ok(built.includes(`data-essay-image="${e.slug}"`));
 }
});


test('all active essay migrations preserve source content, IDs, metadata and continuation exactly',async()=>{
 const {guide}=await import('../src/components/field-guide.mjs');
 const {restoreEssayBody}=await import('../src/components/essay-structure.mjs');
 const migration=JSON.parse(await read('src/content/essay-migration.json'));
 for(const slug of migration.activeSlugs){
  const entry=guide.essays.find(e=>e.slug===slug),source=await read(entry.source),essay=extractEssay(source),built=await read('dist/'+entry.source);
  assert.equal(restoreEssayBody(essay.adaptedBody),essay.body,slug);
  assert.ok(built.includes(essay.adaptedBody),slug);assert.ok(built.includes(essay.continuation),slug);assert.ok(built.includes(essay.metadata),slug);
  assert.equal(built.match(/<title>(.*?)<\/title>/)[1],source.match(/<title>(.*?)<\/title>/)[1],slug+' title metadata');
  assert.ok(!built.includes('legacy-essay-hero'));assert.ok(built.includes('Have a problem to solve?'));
  assert.equal(hash(Buffer.from(source)),entry.sourceSHA256);
  for(const id of [...essay.body.matchAll(/id="([^"]+)"/g)].map(m=>m[1]))assert.ok(built.includes(`id="${id}"`),slug+' '+id);
  for(const heading of essay.headings){assert.ok(built.includes(`href="#${heading.id}"`));assert.ok(built.includes(`id="${heading.id}"`));}
  if(essay.siteNavigation)assert.ok(built.includes('id="adventure"'));
  assert.ok(built.includes(`href="/writing/#${entry.arcId}"`));
 }
});

test('source heading adapter handles opening h2, nested h3, flags and missing anchors without losing text',async()=>{
 const {essayStructure,restoreEssayBody,repairSourceLinks}=await import('../src/components/essay-structure.mjs');
 const {splitHeading}=await import('../src/components/source-headings.mjs');
 const roman=extractEssay(await read('writing/why-roman-law-still-runs-the-world/index.html'));
 assert.equal(roman.headings[0].id,'overview');assert.equal(roman.headings.length,10);
 const literacy=extractEssay(await read('writing/what-systems-literacy-looks-like-at-10/index.html'));
 assert.equal(literacy.headings.filter(h=>h.level===3).length,5);
 assert.equal(new Set(literacy.headings.map(h=>h.id)).size,11);
 assert.equal(restoreEssayBody(literacy.adaptedBody),literacy.body);
 assert.equal(splitHeading("🇨🇦 Canada's Quintessential Media Theorist").label,"Canada's Quintessential Media Theorist");
 const building=extractEssay(await read('writing/building-infrastructure/index.html'));
 assert.ok(building.adaptedBody.includes('href="/writing/if-luck-is-structural/" data-original-href='));
 assert.equal(restoreEssayBody(building.adaptedBody),building.body);
 assert.throws(()=>essayStructure('<section id="a"><h2>A</h2></section><section id="a"><h2>B</h2></section>'),/Duplicate/);
 assert.throws(()=>essayStructure('<section><h3>Orphan</h3></section>'),/without parent/);
 assert.throws(()=>essayStructure('<section><h2>Chart</h2><canvas></canvas></section>'),/Unaudited/);
});


test('editorial relationships cite source evidence and only use shared project IDs',async()=>{
 const relationships=JSON.parse(await read('src/content/relationships.json'));
 for(const [slug,relationship] of Object.entries(relationships.essays)){
  for(const id of relationship.projects)assert.ok(projects.some(p=>p.id===id),slug);
  if(typeof relationship.evidence==='object'){
   const source=await read(relationship.evidence.source);
   const text=source.replace(/<[^>]*>/g,'');assert.ok(text.includes(relationship.evidence.excerpt),slug);
  }else assert.ok(relationship.evidence.length>20);
 }
});

test('About retains all biographical source passages, metadata, fragments and shared components',async()=>{
 const {extractAbout,about}=await import('../src/components/about.mjs');
 const source=await read('about/index.html'),a=extractAbout(source),built=await read('dist/about/index.html');
 for(const text of [a.title,a.subhead,a.metadata,...a.paragraphs,...a.principles])assert.ok(built.includes(text),text);
 for(const id of ['intro','adventure'])assert.ok(built.includes(`id="${id}"`));
 for(const proposal of Object.values(about.proposals)){assert.ok(built.includes(proposal.text));assert.ok(proposal.evidence.length>30);}
 for(const slug of about.essaySelections)assert.ok(built.includes(`data-essay-image="${slug}"`));
 assert.ok(built.includes(projectGrid({compact:true,introduction:'Art, software, photography and education.'})));
 for(const href of ['/work/china.html','/work/loblaw.html','/work/walmart.html','/work/canadian-tire.html','/projects/capital-works/','/projects/the-money-club/','https://jaredgoldberg.org/'])assert.ok(built.includes(`href="${href}"`));
 assert.ok(!built.includes('toc-sublist'));assert.ok(built.includes('Have a problem to solve?'));
 const assets=JSON.parse(await read('src/content/about-assets.json'));
 assert.equal(hash(await readFile(assets.source)),assets.sourceSHA256);
 for(const file of assets.files){assert.equal(hash(await readFile(file.asset)),file.sha256);assert.equal(hash(await readFile('dist/'+file.asset)),file.sha256);}
});

test('Maiden Voyage keeps its published project route and explicit image override',async()=>{
 const {guide}=await import('../src/components/field-guide.mjs');
 const {matchCollection}=await import('../scripts/editorial-image-matching.mjs');
 const entry=guide.essays.find(e=>e.slug==='maiden-voyage');
 assert.equal(entry.path,'/projects/the-money-club/maiden-voyage/');assert.equal(entry.datePublished,'2026-09-22');assert.equal(entry.placementStatus,'proposed');assert.equal(entry.originalSeries.name,'The Money Club');
 const {imageManifest}=await import('../src/content/editorial-images.mjs');
 const s=imageManifest.selections.find(s=>s.essay===entry.slug);
 const files=[s.source,'Maiden Voyage, The-Money-Club.Org.png'];
 assert.equal(s.source,'Maiden-Voyage-The-Money-Club-Org.png');
 assert.deepEqual(matchCollection([entry],[s],files).matches,[{essay:entry.slug,source:s.source}]);
 assert.equal(matchCollection([entry],[{...s,sourceOverride:undefined}],files).duplicates.length,1);
 assert.deepEqual(matchCollection([entry],[s],files.slice(1)).missing,[entry.slug]);
 const built=await read('dist/'+entry.source);
 assert.ok(built.includes('href="../"'));assert.ok(built.includes('href="../../capital-works/"'));
 assert.ok(built.includes('href="/writing/" aria-current="location"'));assert.ok(built.includes('Proposed investigation'));assert.ok(built.includes('The Money Club'));
});

test('all four professional accounts preserve prose, metadata, order, fragments and continuations',async()=>{
 const {professional,extractProfessional,professionalCase}=await import('../src/components/professional.mjs');
 const records=[professional.featured,...professional.accounts];
 assert.deepEqual(records.map(r=>r.id),['china','loblaw','walmart','canadian-tire']);
 for(const record of records){
  const source=await read(record.source),original=extractProfessional(source),built=await read('dist/'+record.source);
  const sourceIds=[...source.matchAll(/<section id="([^"]+)"/g)].map(m=>m[1]);
  for(const id of sourceIds)assert.ok(built.includes(`id="${id}"`),record.id+' #'+id);
  assert.deepEqual([...built.matchAll(/class="case-section(?: case-section--emphasis)?" id="([^"]+)"/g)].map(m=>m[1]),original.sections.map(s=>s.id));
  for(const section of original.sections)assert.ok(built.includes(section.body),record.id+' '+section.id);
  assert.ok(built.includes(original.metadata));assert.equal(built.match(/<title>(.*?)<\/title>/)[1],source.match(/<title>(.*?)<\/title>/)[1]);
  assert.ok(built.includes('Have a problem to solve?'));
  if(original.continuation){assert.ok(built.includes(`href="${original.continuation.href}"`));assert.ok(built.includes(original.continuation.title));}
  for(const other of records)assert.ok(built.includes(`href="${other.path}"`));
  assert.ok(built.includes('href="/about/"'));assert.ok(built.includes('href="/work/"'));
  if(record.kind==='account'){
   assert.equal(hash(Buffer.from(source)),record.sourceSHA256);
   assert.ok(!built.includes('case-hero-image'));assert.ok(built.includes('essay-grid--single'));
   assert.ok(built.includes(`data-essay-image="${record.relatedWriting[0]}"`));
   assert.ok(!built.match(/<header class="case-hero[\s\S]*?<\/header>/)[0].includes('$'),'Portfolio responsibility must not become a hero results metric');
  }
 }
 const ct=await read('dist/work/canadian-tire.html');assert.ok(ct.includes('Objectives &amp; ongoing work'));assert.ok(ct.includes("It's to build next-generation planning tools that:"));
 const loblaw=await read('dist/work/loblaw.html'),walmart=await read('dist/work/walmart.html');
 assert.ok(loblaw.includes("overseeing a $400 million portfolio across No Name and President's Choice"));assert.ok(walmart.includes('overseeing a $30M in-store media product portfolio'));
 const original=await read('work/loblaw.html');
 assert.throws(()=>professionalCase(original,{...professional.accounts[0],sections:[...professional.accounts[0].sections].reverse()}),/Unmapped/);
 assert.throws(()=>extractProfessional(original.replace('<section id="next"','<section id="unexpected"')),/Incomplete/);
 assert.throws(()=>extractProfessional(original.replace('➡️ Next drop: Walmart</a></h2>','➡️ Next drop: Walmart</a></h2><p>Unmapped prose</p>')),/Unmapped professional continuation/);
});

test('professional essay connections cite actual source passages without assigning employer imagery',async()=>{
 const {professional}=await import('../src/components/professional.mjs');
 const {guide}=await import('../src/components/field-guide.mjs');
 for(const record of professional.accounts){
  assert.equal(record.hero,null);assert.equal(record.imageDecision.status,'typography-led');
  for(const evidence of record.relationshipEvidence){const text=(await read(evidence.source)).replace(/<[^>]*>/g,'');assert.ok(text.includes(evidence.excerpt),record.id+' relationship evidence');}
  assert.equal(record.relationshipEvidence.length,2);
  for(const slug of record.relatedWriting)assert.ok(guide.essays.some(e=>e.slug===slug));
 }
 assert.equal(guide.essays.length,27);
 assert.equal(guide.essays.find(e=>e.slug==='maiden-voyage').placementStatus,'proposed');
 assert.ok(JSON.parse(await read('src/content/about.json')).status.includes('proposals'));
});

test('contact preserves metadata and booking destination with a non-delivering prototype',async()=>{
 const {contactPage}=await import('../src/components/contact.mjs');
 const source=await read('contact/index.html'),html=contactPage(source);
 const metadata=s=>s.match(/<meta (?:name="(?:description|twitter:[^"]+)"|property="[^"]+")[^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g);
 assert.deepEqual(metadata(html),metadata(source));
 assert.ok(html.includes(source.match(/<title>.*?<\/title>/)[0]));
 assert.ok(html.includes('id="dm"'));assert.ok(html.includes('https://calendly.com/me-mistergoldberg/30min'));
 assert.ok(html.includes("form-action 'none'; connect-src 'none'"));assert.ok(html.includes('method="dialog"'));assert.ok(html.includes('<fieldset disabled>'));
 assert.ok(html.includes('Form prototype · Nothing is sent.'));assert.ok(html.includes('<noscript>'));
 assert.equal((html.match(/<input /g)||[]).length,2);assert.equal((html.match(/<textarea /g)||[]).length,3);
 assert.equal((html.match(/<(?:input|textarea)[^>]* required /g)||[]).length,4);
});

test('03C native gallery additions are checksummed and capped at supplied source resolution',async()=>{
 const additions=JSON.parse(await read('src/content/photography-high-resolution.json'));
 const originals=JSON.parse(await read('docs/release/evidence/03c/photography-sources.json'));
 assert.equal(additions.files.length,68);
 for(const f of additions.files){const original=originals.find(o=>o.source===f.source);assert.ok(original);assert.equal(f.sourceSHA256,original.sha256);assert.ok(f.width<=original.width);assert.ok(f.height<=original.height);assert.equal(hash(await readFile(f.asset)),f.sha256);}
 const html=await read('dist/photography/index.html');assert.ok(!html.includes('maximum-scale'));assert.ok(!html.includes('user-scalable=no'));assert.ok(!html.includes('data-zoom-lock'));assert.ok(html.includes('<h1 class="u-sr-only">Behind the Camera</h1>'));
 assert.equal((html.match(/data-menu-toggle/g)||[]).length,1);assert.ok(html.includes('class="portfolio-menu-trigger"'));
 for(const file of ['dist/work/china.html','dist/work/index.html','dist/about/index.html'])assert.ok(!(await read(file)).includes('Client unspecified.'));
});
