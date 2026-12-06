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
test('preview has indexing barriers and refuses a production build',async()=>{
 for(const file of ['dist/index.html','dist/writing/if-luck-is-structural/index.html','dist/photography/index.html'])assert.match(await read(file),/name="robots" content="noindex, nofollow"/);
 assert.match(await read('dist/robots.txt'),/Disallow: \//);
 assert.throws(()=>execFileSync(process.execPath,['scripts/build.mjs'],{env:{...process.env,BUILD_ENV:'production'},stdio:'pipe'}));
});
test('gallery data/markup stays intact and recovered behavior matches original Git object',async()=>{
 const bundle=JSON.parse(await read('src/content/photography-assets.json'));
 let source=await read('src/legacy/photography/index.html');
 assert.equal(hash(Buffer.from(source)),bundle.sourceHTMLSHA256);
 for(const [original,derivative] of Object.entries(bundle.fallbacks))source=source.replaceAll(original,derivative);
 const built=await read('dist/photography/index.html');
 const main=s=>s.match(/<main\b[\s\S]*?<\/main>/)[0];assert.equal(main(built),main(source));
 assert.equal(await read('src/legacy/photography-gallery.js'),execFileSync('git',['show','669dbfb:assets/js/photography-gallery.js'],{encoding:'utf8'}));
});

test('editorial inventory retains all 26 source titles, dates, URLs and published arc order',async()=>{
 const guide=JSON.parse(await read('src/content/field-guide.json'));const oldIndex=await read('writing/index.html');
 assert.equal(guide.essays.length,26);assert.equal(guide.arcs.length,5);
 assert.deepEqual(guide.arcs.flatMap(a=>a.slugs),guide.essays.map(e=>e.slug));
 const sections=[...oldIndex.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)].map(m=>m[0]).filter(s=>/<div class="section-title">[^<]*Arc /.test(s));
 for(const [i,section] of sections.entries())assert.deepEqual([...section.matchAll(/<a href="([^"/]+)\/"/g)].map(m=>m[1]),guide.arcs[i].slugs);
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
test('image uncertainty and selected-project relationships remain explicit',async()=>{
 const associations=JSON.parse(await read('src/content/image-associations.json')).selections;
 for(const image of associations){assert.equal(image.editorialConfirmation,'pending');assert.equal(image.association,'inferred');assert.ok(image.evidence);assert.equal(hash(await readFile(image.asset)),image.assetSHA256);}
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
 assert.ok(professional.featured.hero.caption.includes('Client unspecified'));
 assert.ok(built.includes(projects.find(p=>p.id==='project-photography').paragraphs[0]));
 assert.throws(()=>professionalCase(source,{...professional.featured,sections:professional.featured.sections.slice(1)}),/Unmapped/);
 const withoutMedia=professionalCase(source,{...professional.featured,hero:null,relatedProjects:[],relatedWriting:[],next:null});
 assert.ok(!withoutMedia.includes('case-hero-image'));
 assert.ok(!withoutMedia.includes('id="projects"'));
 assert.ok(!withoutMedia.includes('id="writing-title"'));
 assert.ok(withoutMedia.includes('Have a problem to solve?'));
});

test('resolved prototype provenance matches the independently supplied Git blob hash',()=>{
 assert.equal(execFileSync('git',['hash-object','landing-prototype.html'],{encoding:'utf8'}).trim(),'59a3e89ac97885928a8ee17554ba1e4241503d35');
});
