// Explicit source audit; never required by build or GitHub checkout validation.
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {imageManifest} from '../src/content/editorial-images.mjs';
import {matchCollection} from './editorial-image-matching.mjs';
import assert from 'node:assert/strict';
const guide=JSON.parse(await readFile('src/content/field-guide.json','utf8'));
const library=process.env.JG_IMAGE_LIBRARY||imageManifest.library;
const report=matchCollection(guide.essays,imageManifest.selections,(await readdir(library)).filter(f=>!f.startsWith('.')));
assert.deepEqual(report.missing,[]);assert.deepEqual(report.duplicates,[]);
const verified=[];
for(const match of report.matches){
 const expected=imageManifest.selections.find(s=>s.essay===match.essay);
 assert.equal(expected.source,match.source);
 const sha256=createHash('sha256').update(await readFile(join(library,match.source))).digest('hex');
 assert.equal(sha256,expected.sourceSHA256,match.source);verified.push({...match,sha256});
}
await writeFile('docs/audit/editorial-collection-02b.json',JSON.stringify({project:'JG-REDESIGN-02B',date:'2026-12-06',library,verified,missing:report.missing,duplicates:report.duplicates,resolvedDuplicates:report.resolvedDuplicates,unmatched:report.unmatched,supportingFiles:report.supportingFiles},null,2)+'\n');
console.log(`Verified ${verified.length} source hashes and title associations; ${report.unmatched.length} unmatched file.`);
