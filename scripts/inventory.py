"""Read-only source inventory; records raw SEO fields without inferring dates/categories."""
from pathlib import Path
from html.parser import HTMLParser
import hashlib, json, subprocess, xml.etree.ElementTree as ET
class Inventory(HTMLParser):
    def __init__(self):
        super().__init__(); self.meta=[]; self.links=[]; self.images=[]; self.scripts=[]; self.schemas=[]; self.title=''; self.in_title=False; self.in_schema=False; self.schema=''
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='meta': self.meta.append(a)
        if tag in ('a','link'): self.links.append(dict(tag=tag,**a))
        if tag=='img': self.images.append(a)
        if tag=='title': self.in_title=True
        if tag=='script':
            self.scripts.append(a)
            if a.get('type')=='application/ld+json': self.in_schema=True; self.schema=''
    def handle_endtag(self,tag):
        if tag=='title': self.in_title=False
        if tag=='script' and self.in_schema:
            self.schemas.append(json.loads(self.schema)); self.in_schema=False
    def handle_data(self,data):
        if self.in_title: self.title+=data
        if self.in_schema: self.schema+=data
files=subprocess.check_output(['git','ls-tree','-r','--name-only','142a22f'],text=True).splitlines()
pages=[]
for f in files:
    if not f.endswith('.html'): continue
    raw=Path(f).read_text(); p=Inventory(); p.feed(raw)
    route='/'+f.removesuffix('index.html') if f.endswith('index.html') else '/'+f
    pages.append(dict(source=f,path=route,sha256=hashlib.sha256(raw.encode()).hexdigest(),title=p.title,meta=p.meta,links=p.links,images=p.images,structuredData=p.schemas,scripts=p.scripts))
urls=[n.text for n in ET.parse('sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
result={'baseline':'142a22f','pages':pages,'sitemapUrls':urls,'robots':Path('robots.txt').read_text(),'redirectConfiguration':Path('deploy/nginx/jaredgoldberg.ca.conf').read_text(),'notes':['Dates, series and topics are stored verbatim in structuredData; absent values are unknown, not inferred.','Local inventory is not proof of current origin state. See architecture audit for sampled live verification.']}
Path('docs/audit/content-inventory.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
print(f'Inventoried {len(pages)} HTML pages, {len(urls)} sitemap URLs, {sum(p["path"].startswith("/writing/") and p["path"]!="/writing/" for p in pages)} essays.')
