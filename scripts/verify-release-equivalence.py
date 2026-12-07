"""Compare accepted staging output to production, allowing only intentional environment changes."""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parent.parent
stage=root/'out/staging';prod=root/'out/production'
a=json.loads((stage/'artifact-manifest.json').read_text());b=json.loads((prod/'artifact-manifest.json').read_text())
assert {f['path'] for f in a['files']}=={f['path'] for f in b['files']}
for f in a['files']:
 name=f['path'];x=(stage/'site'/name).read_bytes();y=(prod/'site'/name).read_bytes()
 if name.endswith('.html'):
  x=x.replace(b'content="noindex, nofollow"',b'content="index, follow"')
  y=re.sub(rb'(?:&amp;|\?)release=[a-f0-9]{16}',b'',y)
 elif name=='robots.txt':
  assert y==(root/'robots.txt').read_bytes();continue
 assert x==y,'Unexpected environment difference: '+name
print(json.dumps({'status':'PASS','files':len(a['files']),'allowedDifferences':['robots index policy','HTML index policy','content-hashed CSS/JS URLs']}))
