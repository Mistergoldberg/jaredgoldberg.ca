"""Package an already built, checksummed artifact locally. Never contacts a server."""
import pathlib,json,hashlib,tarfile,gzip,io,sys
root=pathlib.Path(__file__).resolve().parent.parent
env=sys.argv[1] if len(sys.argv)>1 else ''
if env not in ['staging','production']:raise SystemExit('Specify staging or production')
base=root/'out'/env;manifest=json.loads((base/'artifact-manifest.json').read_text());site=base/'site'
if manifest['environment']!=env:raise SystemExit('Environment mismatch')
if not manifest['sourceCommit']:raise SystemExit('Rebuild exact exported source with SOURCE_COMMIT before packaging')
expected={f['path'] for f in manifest['files']}
actual={str(p.relative_to(site)) for p in site.rglob('*') if p.is_file()}
if actual!=expected:raise SystemExit('Artifact file set mismatch')
for f in manifest['files']:
 p=site/f['path']
 if p.is_symlink() or hashlib.sha256(p.read_bytes()).hexdigest()!=f['sha256']:raise SystemExit('Artifact checksum/symlink failure: '+f['path'])
with open(base/'candidate.tar.gz','wb') as output:
 with gzip.GzipFile(filename='',fileobj=output,mode='wb',mtime=0) as gz:
  with tarfile.open(fileobj=gz,mode='w') as tar:
   for name in ['artifact-manifest.json']+['site/'+p for p in sorted(expected)]:
    data=(base/name).read_bytes();info=tarfile.TarInfo(name);info.size=len(data);info.mode=0o444;info.mtime=0;tar.addfile(info,io.BytesIO(data))
digest=hashlib.sha256((base/'candidate.tar.gz').read_bytes()).hexdigest();(base/'candidate.tar.gz.sha256').write_text(digest+'  candidate.tar.gz\n');print(env+' package SHA-256 '+digest)
