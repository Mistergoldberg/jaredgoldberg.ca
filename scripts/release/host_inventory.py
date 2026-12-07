"""Read-only content/config digests; not a backup and contains no file contents."""
import hashlib,json,os
from pathlib import Path
roots=[Path('/var/www/jaredgoldberg.ca/public_html'),Path('/etc/nginx')]
rows=[]
for root in roots:
 for base,dirs,files in os.walk(root,followlinks=False):
  dirs[:]=sorted(d for d in dirs if d not in ['auth','qa-jaredgoldberg-ca-auth'])
  for name in sorted(files):
   p=Path(base)/name
   if 'qa.jaredgoldberg.ca' in str(p):continue
   if p.is_symlink():rows.append({'path':str(p),'link':os.readlink(p)})
   elif p.is_file():rows.append({'path':str(p),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size})
print(json.dumps(rows,indent=2))
