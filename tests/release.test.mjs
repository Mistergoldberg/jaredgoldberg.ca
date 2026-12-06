import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildConfig} from '../scripts/build-config.mjs';
import {filesIn} from '../scripts/release-artifact.mjs';
import {relative,resolve} from 'node:path';
const read=p=>readFile(p,'utf8');
const metadata=s=>s.match(/<meta (?:name="(?:description|twitter:[^"]+)"|property="[^"]+")[^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g);
test('environment selection is explicit and unsafe modes fail closed',()=>{
 assert.equal(buildConfig({}).environment,'preview');assert.equal(buildConfig({BUILD_ENV:'staging'}).indexable,false);
 assert.equal(buildConfig({BUILD_ENV:'production'}).contact,'calendly');
 for(const env of [{BUILD_ENV:'typo'},{BUILD_ENV:'production',CONTACT_MODE:'prototype'},{ANALYTICS_MODE:'live'},{CONTACT_MODE:'bad'}])assert.throws(()=>buildConfig(env));
 assert.equal(buildConfig({BUILD_ENV:'staging',CONTACT_MODE:'prototype'}).contact,'prototype');
});
for(const env of ['staging','production'])test(`${env}: exact artifact, original metadata and fragments, contact and indexing`,async()=>{
 const root=resolve('out',env,'site'),manifest=JSON.parse(await read(`out/${env}/artifact-manifest.json`));
 assert.equal(manifest.environment,env);assert.equal(manifest.config.analytics,'disabled');
 assert.deepEqual((await filesIn(root)).map(p=>relative(root,p)),manifest.files.map(f=>f.path));
 for(const f of manifest.files){assert.equal(createHash('sha256').update(await readFile(resolve(root,f.path))).digest('hex'),f.sha256);assert.ok(!/^(review|docs|src|scripts|config|deploy|node_modules)\//.test(f.path));}
 const baseline=JSON.parse(await read('src/content/publication-baseline.json'));
 for(const f of baseline.files.filter(f=>f.path.endsWith('.html'))){
  const source=await read(f.path),built=await read(resolve(root,f.path));assert.deepEqual(metadata(built),metadata(source),f.path);assert.equal(built.match(/<title>.*?<\/title>/)[0],source.match(/<title>.*?<\/title>/)[0]);
  for(const [,id] of source.matchAll(/\bid="([^"]+)"/g))assert.ok(built.includes(`id="${id}"`),f.path+'#'+id);
 }
 for(const f of manifest.files.filter(f=>f.path.endsWith('.html'))){const html=await read(resolve(root,f.path));assert.match(html,env==='production'?/name="robots" content="index, follow"/:/name="robots" content="noindex, nofollow"/);assert.equal((html.match(/rel="canonical"/g)||[]).length,1);}
 const contact=await read(resolve(root,'contact/index.html'));assert.ok(!contact.includes('<form'));assert.ok(!contact.includes('contact.js'));assert.ok(contact.includes('https://calendly.com/me-mistergoldberg/30min'));assert.ok(contact.includes('id="dm"'));
 for(const file of ['wiki.js','analytics-placeholders.js'])assert.match(await read(resolve(root,'assets/js',file)),/function ensureAnalytics\(\)\{ return;/);
});
test('preview retains non-delivery prototype and review tools without cross-environment contamination',async()=>{
 assert.ok((await read('dist/contact/index.html')).includes('Form prototype'));assert.ok((await read('dist/preview.json')).includes('preview'));assert.match(await read('dist/index.html'),/noindex, nofollow/);assert.ok((await read('dist/review/images/index.html')).includes('Editorial image inventory'));
});
