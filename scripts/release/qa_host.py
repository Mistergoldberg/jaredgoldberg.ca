#!/usr/bin/env python3
"""QA-only immutable release adapter. No production activation or backup capability."""
import argparse,contextlib,fcntl,hashlib,http.client,json,os,re,socket,ssl,sys,tarfile,uuid
from pathlib import Path,PurePosixPath
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'backup'))
from release_gate import deploy,require
BASE=Path('/var/www/jaredgoldberg.ca')
RELEASES=BASE/'qa-releases'
CURRENT=BASE/'qa-current'
STATE=BASE/'shared/qa-evidence'

def digest(data):return hashlib.sha256(data).hexdigest()
def safe_name(name):
 p=PurePosixPath(name);require(not p.is_absolute() and '..' not in p.parts and str(p)==name,'Unsafe archive path');return p

def verify(release,sha=None):
 require(release.parent==RELEASES and not release.is_symlink(),'Release outside immutable QA storage')
 raw=(release/'artifact-manifest.json').read_bytes();m=json.loads(raw)
 require(m['environment']=='staging' and m['config']['analytics']=='disabled' and not m['config']['indexable'],'Not a safe staging artifact')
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
  if p.suffix=='.html':require(b'noindex, nofollow' in b,'Missing HTML indexing protection')
 return {'identity':m['sourceCommit']+':'+digest(raw),'manifest':m,'release':release}

class Lock:
 def __init__(self,fd):self.fd=fd
 def check(self):os.fstat(self.fd)
@contextlib.contextmanager
def locked():
 STATE.mkdir(parents=True,exist_ok=True,mode=0o700)
 with open(BASE/'shared/qa-deploy.lock','a') as f:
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

def current():
 if not CURRENT.exists() and not CURRENT.is_symlink():return None
 require(CURRENT.is_symlink(),'QA current must be a symlink')
 site=CURRENT.resolve();require(site.name=='site' and site.parent.parent==RELEASES,'QA pointer escaped releases')
 return verify(site.parent)

def switch(release):
 tmp=BASE/('qa-next-'+uuid.uuid4().hex)
 os.symlink(str(release/'site'),tmp);os.replace(tmp,CURRENT)
 fd=os.open(BASE,os.O_RDONLY);os.fsync(fd);os.close(fd)

def request(path,authorization):
 conn=http.client.HTTPSConnection('qa.jaredgoldberg.ca',timeout=20)
 conn.sock=ssl.create_default_context().wrap_socket(socket.create_connection(('127.0.0.1',443),20),server_hostname='qa.jaredgoldberg.ca')
 headers={'Authorization':authorization} if authorization else {}
 conn.request('GET',path,headers=headers);r=conn.getresponse();body=r.read();result=(r.status,dict(r.getheaders()),body);conn.close();return result

def http_verify(info,authorization):
 for r in info['manifest']['files']:
  route='/'+r['path'];route=route[:-10] if route.endswith('index.html') else route
  status,headers,body=request(route,authorization)
  h={k.lower():v for k,v in headers.items()}
  require(status==200 and digest(body)==r['sha256'],'HTTP content verification failed: '+route)
  require('noindex' in h.get('x-robots-tag','') and 'no-store' in h.get('cache-control',''),'HTTP privacy headers missing')
 for auth in [None,'Basic aW52YWxpZDppbnZhbGlk']:
  for path in ['/','/robots.txt','/assets/css/redesign.css','/contact/','/photography/']:
   require(request(path,auth)[0]==401,'Anonymous/incorrect authentication not denied')

class Adapter:
 def __init__(self,authorization):self.authorization=authorization;self.retained={}
 def lock(self):return locked()
 def identity(self):
  info=current();return info['identity'] if info else None
 def validate_candidate(self,candidate):return verify(candidate)['identity']
 def verify_predecessor(self,identity):
  if identity in self.retained:info=verify(self.retained[identity])
  else:info=current();require(info and info['identity']==identity,'Unrecognized predecessor');self.retained[identity]=info['release']
  require(info['identity']==identity,'Predecessor changed');return identity
 def activate(self,candidate):switch(candidate)
 def validate_activated(self,candidate):http_verify(verify(candidate),self.authorization)
 def rollback(self,identity):switch(self.retained[identity])
 def validate_rollback(self,identity):http_verify(current(),self.authorization)
 def record_success(self,result):
  with open(STATE/(result['transaction_id']+'.json'),'x') as f:
   os.fchmod(f.fileno(),0o600);json.dump(result,f,indent=2);f.flush();os.fsync(f.fileno())

def main():
 p=argparse.ArgumentParser();p.add_argument('action',choices=['install','inspect','bootstrap','activate']);p.add_argument('--package',type=Path);p.add_argument('--sha');p.add_argument('--digest');p.add_argument('--release');p.add_argument('--expected');a=p.parse_args()
 if a.action=='install':result=install(a.package,a.sha,a.digest)
 elif a.action=='inspect':result=current()
 elif a.action=='bootstrap':
  # Establish an explicit protected maintenance predecessor, never a copy of production.
  require(re.fullmatch('[a-f0-9]{40}',a.sha or ''),'Missing bootstrap source SHA')
  with locked():
   require(current() is None,'QA already active');target=RELEASES/('maintenance-'+a.sha[:12]);require(not target.exists(),'Maintenance release exists');(target/'site').mkdir(parents=True)
   files={'index.html':b'<!doctype html><html lang="en"><head><meta name="robots" content="noindex, nofollow"><title>Protected staging</title></head><body><h1>Protected staging is being prepared.</h1></body></html>','robots.txt':b'User-agent: *\nDisallow: /\n'}
   m={'environment':'staging','sourceCommit':a.sha,'kind':'maintenance','config':{'analytics':'disabled','indexable':False},'files':[]}
   for name,data in files.items():(target/'site'/name).write_bytes(data);m['files'].append({'path':name,'bytes':len(data),'sha256':digest(data)})
   (target/'artifact-manifest.json').write_text(json.dumps(m,sort_keys=True));seal(target);result=verify(target);switch(target)
 else:
  require(re.fullmatch('[a-zA-Z0-9-]+',a.release or ''),'Bad release ID')
  credentials=json.load(sys.stdin);import base64
  authorization='Basic '+base64.b64encode((credentials['username']+':'+credentials['password']).encode()).decode()
  result=deploy(Adapter(authorization),RELEASES/a.release,a.expected)
 if result and 'release' in result:result={'identity':result['identity'],'release':result['release'].name,'files':len(result['manifest']['files'])}
 print(json.dumps(result))
if __name__=='__main__':main()
