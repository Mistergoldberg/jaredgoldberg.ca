"""Read-only artifact audit. No network, browser, credentials or third-party modules."""
import json,re,hashlib,pathlib,urllib.parse,html
from html.parser import HTMLParser
ROOT=pathlib.Path(__file__).resolve().parent.parent
class Page(HTMLParser):
 def __init__(self,text):
  super().__init__();self.ids=set();self.links=[];self.assets=[];self.canonicals=[];self.metadata=[];self.feed(text)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.add(a['id'])
  if tag=='a' and a.get('href'):self.links.append(a['href'])
  if tag in ['img','script','source','video','audio','iframe'] and a.get('src'):self.assets.append(a['src'])
  if tag=='link':
   if a.get('rel')=='canonical':self.canonicals.append(a.get('href'))
   elif a.get('href'):self.assets.append(a['href'])
  if a.get('srcset'):self.assets.extend(x.strip().split()[0] for x in a['srcset'].split(',') if x.strip())

def audit(env):
 site=ROOT/'out'/env/'site';manifest=json.loads((site.parent/'artifact-manifest.json').read_text());files={p['path']:p for p in manifest['files']}
 failures=[];external=set();pages={p:Page((site/p).read_text()) for p in files if p.endswith('.html')};canonical=[];links=0;assets=0
 for p,r in files.items():
  if hashlib.sha256((site/p).read_bytes()).hexdigest()!=r['sha256']:failures.append(['checksum',p])
  if p.startswith(('review/','docs/','deploy/','src/','scripts/','node_modules/')) or p in ['preview.json','landing-prototype.html','design-system.html'] or p.endswith(('.md','.map','.conf')):failures.append(['private-output',p])
 for p,page in pages.items():
  base='https://jaredgoldberg.ca/'+p.replace('index.html','');canonical+=page.canonicals
  if page.canonicals!=[base]:failures.append(['canonical',p,page.canonicals])
  for attr,items in [('link',page.links),('asset',page.assets)]:
   for ref in items:
    if ref.startswith(('mailto:','tel:','data:','javascript:')):continue
    u=urllib.parse.urlsplit(urllib.parse.urljoin(base,ref));
    if u.netloc not in ['jaredgoldberg.ca','www.jaredgoldberg.ca']:external.add(u.scheme+'://'+u.netloc);continue
    path=urllib.parse.unquote(u.path).lstrip('/');path=path+'index.html' if not path or path.endswith('/') else path
    if path not in files and path+'/index.html' in files:path+='/index.html'
    if path not in files:failures.append([attr,p,ref]);continue
    if u.fragment and path in pages and urllib.parse.unquote(u.fragment) not in pages[path].ids:failures.append(['fragment',p,ref])
    if attr=='link':links+=1
    else:assets+=1
 for p in files:
  if p.endswith('.css'):
   for ref in re.findall(r'url\([\s\'"]*([^\)\'"\s]+)',(site/p).read_text()):
    if ref.startswith(('data:','http')):continue
    target=urllib.parse.unquote(urllib.parse.urlsplit(urllib.parse.urljoin('/'+p,ref)).path).lstrip('/')
    if target not in files:failures.append(['css-asset',p,ref])
 if len(canonical)!=len(set(canonical)):failures.append(['duplicate-canonical'])
 sitemap=re.findall(r'<loc>(.*?)</loc>',(site/'sitemap.xml').read_text())
 if set(sitemap)!=set(canonical):failures.append(['sitemap-difference',sorted(set(sitemap)^set(canonical))])
 report={'environment':env,'pages':len(pages),'files':len(files),'bytes':sum(f['bytes'] for f in files.values()),'localLinks':links,'assetReferences':assets,'externalOrigins':sorted(external),'failures':failures,'sitemapEntries':len(sitemap)}
 return report
if __name__=='__main__':
 reports=[audit(env) for env in ['staging','production']]
 (ROOT/'docs/release/evidence/artifact-audit.json').write_text(json.dumps(reports,indent=2)+'\n')
 print(json.dumps(reports,indent=2));raise SystemExit(any(r['failures'] for r in reports))
