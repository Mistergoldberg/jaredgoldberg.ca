#!/usr/bin/env python3
"""Production-only immutable release adapter with retained physical-root rollback. No backup operations."""
import argparse,contextlib,fcntl,hashlib,http.client,json,os,re,socket,ssl,sys,tarfile,uuid,subprocess,datetime,time,concurrent.futures
from pathlib import Path,PurePosixPath
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'backup'))
from release_gate import deploy,require
BASE=Path('/var/www/jaredgoldberg.ca')
RELEASES=BASE/'production-releases'
CURRENT=BASE/'production-current'
STATE=BASE/'shared/production-evidence'
LEGACY=BASE/'public_html'
NGINX=Path('/etc/nginx/sites-available/jaredgoldberg.ca')
ORIGINAL=Path(__file__).with_name('baseline.conf')
DESIRED=Path(__file__).with_name('production.conf')

def digest(data):return hashlib.sha256(data).hexdigest()
def safe_name(name):
 p=PurePosixPath(name);require(not p.is_absolute() and '..' not in p.parts and str(p)==name,'Unsafe archive path');return p

def verify(release,sha=None):
 require(release.parent==RELEASES and not release.is_symlink(),'Release outside immutable production storage')
 raw=(release/'artifact-manifest.json').read_bytes();m=json.loads(raw)
 require(m['environment']=='production' and m['config']['analytics']=='disabled' and m['config']['indexable'] and m['config']['contact']=='calendly','Not an approved production artifact')
 require(re.fullmatch('[a-f0-9]{40}',m['sourceCommit']),'Missing exact source revision')
 if sha:require(m['sourceCommit']==sha,'Source identity mismatch')
 expected={r['path'] for r in m['files']};require(len(expected)==len(m['files']),'Duplicate manifest paths')
 actual=set()
 for p in (release/'site').rglob('*'):
  require(not p.is_symlink(),'Artifact symlink forbidden')
  if p.is_file():actual.add(p.relative_to(release/'site').as_posix())
 require(actual==expected,'Artifact file set mismatch')
 for r in m['files']:
  safe_name(r['path']);p=release/'site'/r['path'];b=p.read_bytes();require(len(b)==r['bytes'] and digest(b)==r['sha256'],'Artifact checksum mismatch')
  require(not (p.stat().st_mode & 0o222),'Release is not sealed')
  if p.suffix=='.html':
   require(b'noindex' not in b.lower(),'Production noindex forbidden')
   require(b'<form' not in b.lower(),'Production form forbidden')
 return {'identity':m['sourceCommit']+':'+digest(raw),'manifest':m,'release':release}

class Lock:
 def __init__(self,fd):self.fd=fd
 def check(self):os.fstat(self.fd)
@contextlib.contextmanager
def locked():
 STATE.mkdir(parents=True,exist_ok=True,mode=0o700)
 with open(BASE/'shared/production-deploy.lock','a') as f:
  fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB);yield Lock(f.fileno())

def seal(path):
 for p in path.rglob('*'):os.chmod(p,0o555 if p.is_dir() else 0o444)
 os.chmod(path,0o555)

def install(package,sha,expected_digest):
 require(re.fullmatch('[a-f0-9]{40}',sha),'Bad source revision')
 require(digest(package.read_bytes())==expected_digest,'Package digest mismatch')
 with locked():
  RELEASES.mkdir(parents=True,exist_ok=True)
  target=RELEASES/(sha[:12]+'-'+expected_digest[:12]);require(not target.exists(),'Release already exists; inspect instead of overwriting')
  with tarfile.open(package,'r:gz') as tar:
   members=tar.getmembers();names=[m.name for m in members];require(len(set(names))==len(names),'Duplicate archive names')
   for member in members:
    safe_name(member.name);require(member.isfile(),'Only regular artifact files allowed');require(member.name=='artifact-manifest.json' or member.name.startswith('site/'),'Unexpected package member')
   manifest=json.load(tar.extractfile('artifact-manifest.json'))
   require(set(names)=={'artifact-manifest.json'}|{'site/'+r['path'] for r in manifest['files']},'Package file set mismatch')
   target.mkdir(mode=0o700)
   for member in members:
    out=target/member.name;out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(tar.extractfile(member).read())
  seal(target);return verify(target,sha)

def legacy_inventory():
 require(LEGACY.is_dir() and not LEGACY.is_symlink(),'Physical legacy root missing')
 rows=[]
 for p in sorted(LEGACY.rglob('*')):
  require(not p.is_symlink(),'Legacy symlink needs explicit review')
  if p.is_file():rows.append({'path':p.relative_to(LEGACY).as_posix(),'sha256':digest(p.read_bytes()),'bytes':p.stat().st_size})
 return {'files':rows,'configSHA256':digest(ORIGINAL.read_bytes())}

def legacy():
 raw=(STATE/'legacy-identity.json').read_bytes();m=json.loads(raw)
 require(legacy_inventory()==m,'Retained legacy root/config changed')
 return {'identity':'legacy:'+digest(raw),'release':LEGACY,'manifest':m,'legacy':True}

def initialize():
 with locked():
  require(not CURRENT.exists() and not CURRENT.is_symlink(),'Production already has a pointer')
  require(NGINX.read_bytes()==ORIGINAL.read_bytes(),'Unexpected original Nginx configuration')
  require(not (STATE/'legacy-identity.json').exists(),'Legacy already registered')
  data=json.dumps(legacy_inventory(),sort_keys=True).encode()
  with open(STATE/'legacy-identity.json','xb') as f:os.fchmod(f.fileno(),0o600);f.write(data);f.flush();os.fsync(f.fileno())
  return legacy()

def current():
 if not CURRENT.exists() and not CURRENT.is_symlink():
  require(NGINX.read_bytes()==ORIGINAL.read_bytes(),'Unexpected initial configuration');return legacy()
 require(CURRENT.is_symlink(),'Production current must be a symlink')
 site=CURRENT.resolve()
 if site==LEGACY:info=legacy();expected=ORIGINAL
 else:
  require(site.name=='site' and site.parent.parent==RELEASES,'Production pointer escaped releases')
  info=verify(site.parent);expected=DESIRED
 require(NGINX.read_bytes()==expected.read_bytes(),'Production configuration drift')
 return info

def configure(path):
 data=path.read_bytes();old=NGINX.read_bytes()
 if old==data:return
 require(old in [ORIGINAL.read_bytes(),DESIRED.read_bytes()],'Unrecognized Nginx config')
 def write(b):
  temp=NGINX.with_name('.jg-production-'+uuid.uuid4().hex)
  with open(temp,'xb') as f:os.fchmod(f.fileno(),0o644);f.write(b);f.flush();os.fsync(f.fileno())
  os.replace(temp,NGINX)
 try:
  write(data);subprocess.run(['nginx','-t'],check=True,capture_output=True);subprocess.run(['systemctl','reload','nginx'],check=True,capture_output=True)
 except BaseException:
  write(old);subprocess.run(['nginx','-t'],check=True,capture_output=True);subprocess.run(['systemctl','reload','nginx'],check=True,capture_output=True);raise

def switch(release):
 tmp=BASE/('production-next-'+uuid.uuid4().hex)
 os.symlink(str(LEGACY if release==LEGACY else release/'site'),tmp);os.replace(tmp,CURRENT)
 fd=os.open(BASE,os.O_RDONLY);os.fsync(fd);os.close(fd)

def request(path,authorization):
 conn=http.client.HTTPSConnection('jaredgoldberg.ca',timeout=20)
 conn.sock=ssl.create_default_context().wrap_socket(socket.create_connection(('127.0.0.1',443),20),server_hostname='jaredgoldberg.ca')
 headers={'Authorization':authorization} if authorization else {}
 conn.request('GET',path,headers=headers);r=conn.getresponse();body=r.read();result=(r.status,dict(r.getheaders()),body);conn.close();return result

def http_verify(info,authorization=None):
 if info.get('legacy'):
  paths=['index.html','money/index.html','assets/js/wiki.js']
  rows=[r for r in info['manifest']['files'] if r['path'] in paths]
 else:rows=info['manifest']['files']
 for r in rows:
  route='/'+r['path'];route=route[:-10] if route.endswith('index.html') else route
  status,headers,body=request(route,None);h={k.lower():v for k,v in headers.items()}
  require(status==200 and digest(body)==r['sha256'],'Origin content verification failed: '+route)
  require('noindex' not in h.get('x-robots-tag','').lower() and 'www-authenticate' not in h,'Production indexing/auth failure')
 if not info.get('legacy'):
  for path in ['/docs/release/DEPLOYMENT.md','/src/content/about.json','/artifact-manifest.json','/.env','/landing-prototype.html','/review/images/']:
   require(request(path,None)[0] in [403,404],'Internal file exposed')
  require(request('/photography',None)[0]==301,'Gallery slash redirect missing')
  require(digest(request('/money/',None)[2])==next(r['sha256'] for r in legacy()['manifest']['files'] if r['path']=='money/index.html'),'Student hub changed')


def edge_verify(info):
 # Exact public bytes, using the same content-versioned CSS/JS URLs as production HTML.
 def check(r):
  route='/'+r['path'];route=route[:-10] if route.endswith('index.html') else route
  if route.endswith(('.js','.css')):route+='?release='+r['sha256'][:16]
  result=subprocess.run(['curl','--fail','--silent','--show-error','--compressed','--max-time','30','--retry','1','https://jaredgoldberg.ca'+route],capture_output=True)
  require(result.returncode==0 and digest(result.stdout)==r['sha256'],'Public edge verification failed: '+route)
 with concurrent.futures.ThreadPoolExecutor(max_workers=6) as executor:list(executor.map(check,info['manifest']['files']))

class Adapter:
 def __init__(self):self.retained={}
 def lock(self):return locked()
 def identity(self):
  info=current();return info['identity'] if info else None
 def validate_candidate(self,candidate):return (legacy() if candidate==LEGACY else verify(candidate))['identity']
 def verify_predecessor(self,identity):
  if identity in self.retained:info=legacy() if self.retained[identity]==LEGACY else verify(self.retained[identity])
  else:info=current();require(info and info['identity']==identity,'Unrecognized predecessor');self.retained[identity]=info['release']
  require(info['identity']==identity,'Predecessor changed');return identity
 def activate(self,candidate):
  switch(candidate);configure(ORIGINAL if candidate==LEGACY else DESIRED)
 def validate_activated(self,candidate):
  if candidate==LEGACY:return self.validate_rollback(legacy()['identity'])
  info=verify(candidate)
  # Wait only for graceful Nginx worker replacement, then enforce the full manifest.
  for attempt in range(30):
   if digest(request('/',None)[2])==next(r['sha256'] for r in info['manifest']['files'] if r['path']=='index.html'):break
   time.sleep(0.1)
  http_verify(info);edge_verify(info)
 def rollback(self,identity):
  target=self.retained[identity];switch(target);configure(ORIGINAL if target==LEGACY else DESIRED)
 def validate_rollback(self,identity):
  info=current();http_verify(info)
  if not info.get('legacy'):edge_verify(info)
  else:
   r=next(r for r in info['manifest']['files'] if r['path']=='index.html')
   body=subprocess.check_output(['curl','--fail','--silent','--show-error','--compressed','--max-time','30','https://jaredgoldberg.ca/'])
   require(digest(body)==r['sha256'],'Public legacy rollback not verified')
 def record_success(self,result):
  result['deployedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
  with open(STATE/(result['transaction_id']+'.json'),'x') as f:
   os.fchmod(f.fileno(),0o600);json.dump(result,f,indent=2);f.flush();os.fsync(f.fileno())

def main():
 p=argparse.ArgumentParser();p.add_argument('action',choices=['initialize','install','inspect','activate','rollback']);p.add_argument('--package',type=Path);p.add_argument('--sha');p.add_argument('--digest');p.add_argument('--release');p.add_argument('--expected');a=p.parse_args()
 if a.action=='initialize':result=initialize()
 elif a.action=='install':result=install(a.package,a.sha,a.digest)
 elif a.action=='inspect':result=current()
 elif a.action=='rollback':
  require(a.release=='legacy' or re.fullmatch('[a-zA-Z0-9-]+',a.release or ''),'Bad rollback target')
  result=deploy(Adapter(),LEGACY if a.release=='legacy' else RELEASES/a.release,a.expected)
 else:
  require(re.fullmatch('[a-zA-Z0-9-]+',a.release or ''),'Bad release ID')
  result=deploy(Adapter(),RELEASES/a.release,a.expected)
 if result and 'release' in result:result={'identity':result['identity'],'release':result['release'].name,'files':len(result['manifest']['files'])}
 print(json.dumps(result))
if __name__=='__main__':main()
