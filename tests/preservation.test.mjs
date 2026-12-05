import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {extractEssay} from '../src/components/essay.mjs';
import {projectGrid,projects} from '../src/components/editorial.mjs';
const read=p=>readFile(p,'utf8');
const hash=b=>createHash('sha256').update(b).digest('hex');
test('frozen landing and all original published sources remain byte-identical',async()=>{
 const baseline=JSON.parse(await read('docs/audit/baseline.json'));
 for(const [path,digest] of Object.entries({...baseline.reference,...baseline.publishedFiles}))assert.equal(hash(await readFile(path)),digest,path);
});
test('essay preserves exact body markup, metadata, IDs and continuation',async()=>{
 const source=await read('writing/if-luck-is-structural/index.html');
 const essay=extractEssay(source);const generated=await read('dist/writing/if-luck-is-structural/index.html');
 assert.ok(generated.includes(essay.body));assert.ok(generated.includes(essay.continuation));assert.ok(generated.includes(essay.metadata));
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
 const source=await read('photography/index.html'),built=await read('dist/photography/index.html');
 const main=s=>s.match(/<main\b[\s\S]*?<\/main>/)[0];assert.equal(main(built),main(source));
 assert.equal(await read('src/legacy/photography-gallery.js'),execFileSync('git',['show','669dbfb:assets/js/photography-gallery.js'],{encoding:'utf8'}));
});
