"""Generate the index's editorial dataset from unchanged published sources.
Source fields remain distinct from proposed browsing themes/image associations.
"""
from pathlib import Path
import re,json,html,hashlib
from urllib.parse import urlsplit
plain=lambda s:html.unescape(re.sub(r'<[^>]+>','',s)).strip()
index=Path('writing/index.html').read_text()
arcs=[]
for section in re.findall(r'<section\b[^>]*>[\s\S]*?</section>',index):
    title=re.search(r'<div class="section-title">(.*?)</div>',section)
    if not title or 'Arc ' not in title[1]:continue
    slugs=re.findall(r'<a href="([^"/]+)/"',section)
    paragraphs=re.findall(r'<p>(.*?)</p>',section,re.S)
    arcs.append({'id':'arc-'+str(len(arcs)+1),'title':re.sub(r'^.*?(?=Arc )','',plain(title[1])),'subtitle':plain(paragraphs[0]),'sourceIntroduction':[plain(p) for p in paragraphs], 'slugs':slugs,'source':'writing/index.html'})
original_slugs=[slug for arc in arcs for slug in arc['slugs']]
assert len(original_slugs)==26 and len(set(original_slugs))==26
publications=json.loads(Path('src/content/essay-publications.json').read_text())['essays']
registrations={p['slug']:p for p in publications}
assert len(registrations)==len(publications), 'Duplicate publication slug'
assert not set(registrations).intersection(original_slugs), 'Do not override preserved sources'
for publication in publications:
    assert re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',publication['slug']), 'Invalid slug'
    assert publication.get('category') and publication.get('themes'), 'Explicit editorial category/themes required'
    arc=next((a for a in arcs if a['id']==publication['arcId']),None)
    assert arc, 'Unknown investigation'
    arc['slugs'].append(publication['slug'])
migration=json.loads(Path('src/content/essay-migration.json').read_text())
migration_by_slug={e['slug']:e for e in migration['essays']}
themes=json.loads(Path('src/content/editorial-themes.json').read_text())['themes']
for publication in publications:
    assert set(publication['themes']).issubset({t['id'] for t in themes}), 'Unknown browsing theme'
    for theme in themes:
        if theme['id'] in publication['themes']:theme['slugs'].append(publication['slug'])
images=json.loads(Path('src/content/image-associations.json').read_text())['selections']
entries=[]
for arc in arcs:
 for order,slug in enumerate(arc['slugs'],1):
    source=registrations.get(slug,{}).get('source','writing/'+slug+'/index.html')
    assert re.fullmatch(r'(?:writing|projects)/[a-z0-9/-]+/index\.html',source) and '..' not in source, 'Invalid registered source'
    raw=Path(source).read_text()
    main=re.search(r'<main class="wiki-main">([\s\S]*?)</main>',raw)[1]
    schema=json.loads(re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>',raw)[1])
    title=plain(re.search(r'<h1[^>]*>(.*?)</h1>',main,re.S)[1])
    intro=plain(re.search(r'<p[^>]*>(.*?)</p>',main,re.S)[1])
    canonical=re.search(r'<link rel="canonical" href="([^"]+)"',raw)[1]
    assert urlsplit(canonical).netloc=='jaredgoldberg.ca' and urlsplit(canonical).path=='/'+source.removesuffix('index.html'), 'Canonical/source route mismatch'
    image=next((i for i in images if i['essay']==slug),None)
    continuation=re.search(r'<section class="essay-footer-links[\s\S]*?</section>',main)
    entries.append({'slug':slug,'title':title,'url':canonical,'path':urlsplit(canonical).path,'datePublished':schema.get('datePublished'),'dateModified':schema.get('dateModified'),'originalCategory':schema.get('articleSection'),'originalTopics':schema.get('about',[]),'originalSeries':schema.get('isPartOf'),'arcId':arc['id'],'orderWithinArc':order,'description':schema.get('description'),'introductoryParagraph':intro,'source':source,'sourceSHA256':hashlib.sha256(raw.encode()).hexdigest(),'themes':[t['id'] for t in themes if slug in t['slugs']],'imageId':image.get('imageId') if image else None,'placementStatus':registrations.get(slug,{}).get('placementStatus','original'),'editorialCategory':registrations.get(slug,{}).get('category'),'migrationReadiness':{'template':migration_by_slug.get(slug,{}).get('status','pending'),'completeSource':True,'hasContinuation':bool(continuation),'dateAvailable':bool(schema.get('datePublished'))},'decisions':(['Original category not explicitly recorded; do not substitute proposed themes.'] if not schema.get('articleSection') else [])+(['Illustration title-matched to the user-confirmed Hero-Image-Collection.'] if image and image.get('editorialConfirmation')=='user-confirmed' else ['No essay-specific illustration confirmed.']), 'continuationLinks':re.findall(r'href="([^"]+)"',continuation[0]) if continuation else []})
assert len(entries)==26+len(publications) and len({e['slug'] for e in entries})==len(entries)
assert all(e['themes'] for e in entries)
result={'schemaVersion':1,'project':'JG-REDESIGN-02B','seriesTitle':'The Complete Field Guide to How Systems Actually Work','sourceIndex':'writing/index.html','indexIntroduction':'An ongoing investigation into the systems we inhabit, the incentives that shape our behaviour, and the things we might build differently.','indexIntroductionStatus':'user-approved, JG-REDESIGN-01D','featuredSlug':'if-luck-is-structural','selectedSlugs':['real-systems-incentives','learning-labs-what-education-becomes-after-ai','the-future-of-work-is-a-design-problem'],'themes':themes,'arcs':arcs,'essays':entries}
Path('src/content/field-guide.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(f'Editorial inventory: {len(entries)} essays in {len(arcs)} original arcs; {sum(e["originalCategory"] is not None for e in entries)} explicit original category; six accepted browsing themes; source categories remain distinct.')
