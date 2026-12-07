"""Real filesystem/artifact/lock tests of the QA-only adapter, with no network or host writes."""
import importlib.util,json,os,sys,tempfile,unittest,tarfile,io,hashlib
from unittest.mock import patch
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('qa',ROOT/'scripts/release/qa_host.py');q=importlib.util.module_from_spec(spec);spec.loader.exec_module(q)
class Tests(unittest.TestCase):
 def setUp(self):
  self.temp=tempfile.TemporaryDirectory();self.root=Path(self.temp.name).resolve();q.BASE=self.root;q.RELEASES=self.root/'qa-releases';q.CURRENT=self.root/'qa-current';q.STATE=self.root/'shared/qa-evidence';q.STATE.mkdir(parents=True);self.sha='a'*40
 def tearDown(self):
  for p in self.root.rglob('*'):
   if not p.is_symlink():os.chmod(p,0o700 if p.is_dir() else 0o600)
  self.temp.cleanup()
 def package(self,extra=None):
  data=b'<meta name="robots" content="noindex, nofollow">fixture';m={'environment':'staging','sourceCommit':self.sha,'config':{'analytics':'disabled','indexable':False},'files':[{'path':'index.html','bytes':len(data),'sha256':q.digest(data)}]};p=self.root/'candidate.tar.gz'
  with tarfile.open(p,'w:gz') as t:
   entries=[('artifact-manifest.json',json.dumps(m).encode()),('site/index.html',data)]
   if extra:entries.append((extra,b'fixture'))
   for name,b in entries:i=tarfile.TarInfo(name);i.size=len(b);t.addfile(i,io.BytesIO(b))
  return p,q.digest(p.read_bytes())
 def test_install_identity_seal_and_atomic_switch(self):
  p,h=self.package();r=q.install(p,self.sha,h);q.switch(r['release']);self.assertEqual(q.current()['identity'],r['identity']);self.assertEqual((r['release']/'site/index.html').stat().st_mode&0o222,0)
 def test_reject_wrong_digest(self):
  p,h=self.package()
  with self.assertRaises(Exception):q.install(p,self.sha,'0'*64)
 def test_reject_wrong_source(self):
  p,h=self.package()
  with self.assertRaises(Exception):q.install(p,'b'*40,h)
 def test_reject_traversal(self):
  p,h=self.package('../outside')
  with self.assertRaises(Exception):q.install(p,self.sha,h)
  self.assertFalse((self.root/'outside').exists())
 def test_reject_extra_files(self):
  p,h=self.package('site/unexpected.txt')
  with self.assertRaises(Exception):q.install(p,self.sha,h)
 def test_reject_release_overwrite(self):
  p,h=self.package();q.install(p,self.sha,h)
  with self.assertRaises(Exception):q.install(p,self.sha,h)
 def test_reject_corrupt_predecessor(self):
  p,h=self.package();r=q.install(p,self.sha,h);f=r['release']/'site/index.html';f.chmod(0o600);f.write_text('corrupt');f.chmod(0o444)
  with self.assertRaises(Exception):q.verify(r['release'])
 def test_reject_pointer_escape(self):
  os.symlink('/var/www/jaredgoldberg.ca/public_html',q.CURRENT)
  with self.assertRaises(Exception):q.current()
 def test_failed_http_restores_real_predecessor(self):
  p,h=self.package();old=q.install(p,self.sha,h);q.switch(old['release'])
  self.sha='b'*40;p,h=self.package();new=q.install(p,self.sha,h)
  def http(info,auth):
   if info['identity']==new['identity']:raise RuntimeError('simulated HTTP failure')
  with patch.object(q,'http_verify',side_effect=http):
   with self.assertRaisesRegex(RuntimeError,'simulated HTTP failure'):q.deploy(q.Adapter('fixture'),new['release'],old['identity'])
  self.assertEqual(q.current()['identity'],old['identity']);self.assertTrue(new['release'].exists())
 def test_success_receipt_and_retention(self):
  p,h=self.package();old=q.install(p,self.sha,h);q.switch(old['release'])
  self.sha='b'*40;p,h=self.package();new=q.install(p,self.sha,h)
  with patch.object(q,'http_verify'):
   result=q.deploy(q.Adapter('fixture'),new['release'],old['identity'])
  self.assertEqual(q.current()['identity'],new['identity']);self.assertEqual(q.verify(old['release'])['identity'],old['identity'])
  self.assertEqual(json.loads((q.STATE/(result['transaction_id']+'.json')).read_text()),result)
 def test_real_lock_contention(self):
  with q.locked():
   with self.assertRaises(BlockingIOError):
    with q.locked():pass
if __name__=='__main__':unittest.main()
