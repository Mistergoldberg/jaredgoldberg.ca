"""Explicit read-only HTTP audit of known publication inventory (does not execute scripts)."""
import concurrent.futures,hashlib,json,pathlib,urllib.request,urllib.error,re,subprocess
ROOT=pathlib.Path(__file__).resolve().parent.parent
baseline=json.loads((ROOT/'src/content/publication-baseline.json').read_text())
paths=[f['path'] for f in baseline['files'] if f['path'].endswith('.html')]+['robots.txt','sitemap.xml','assets/js/wiki.js','assets/js/analytics-placeholders.js']
def check(path):
 url='https://jaredgoldberg.ca/'+path.replace('index.html','')
 try:
  response=subprocess.run(['curl','--silent','--show-error','--max-time','20','--write-out','\n%{http_code}',url],capture_output=True,check=True)
  b,status=response.stdout.rsplit(b'\n',1);text=b.decode('utf8');local=(ROOT/path).read_bytes()
  return {'path':path,'url':url,'status':int(status),'sha256':hashlib.sha256(b).hexdigest(),'matchesSource':b==local,'canonical':re.findall(r'<link rel="canonical" href="([^"]+)"',text),'measurementIDs':sorted(set(re.findall(r'G-[A-Z0-9]{8,}',text)))}
 except Exception as e:return {'path':path,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:results=list(pool.map(check,paths))
(ROOT/'docs/release/evidence/public-baseline.json').write_text(json.dumps(results,indent=2)+'\n')
print(json.dumps({'requests':len(results),'errors':sum('error' in r for r in results),'non200':sum(r.get('status')!=200 for r in results),'byteMatches':sum(r.get('matchesSource',False) for r in results)}))
