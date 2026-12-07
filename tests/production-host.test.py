"""Real filesystem/artifact/lock tests of the production adapter, with no network or host writes."""
import importlib.util,json,os,sys,tempfile,unittest,tarfile,io,hashlib
from unittest.mock import patch
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('production',ROOT/'scripts/release/production_host.py');q=importlib.util.module_from_spec(spec);spec.loader.exec_module(q)
class Tests(unittest.TestCase):
 def setUp(self):
  self.temp=tempfile.TemporaryDirectory();self.root=Path(self.temp.name).resolve();q.BASE=self.root;q.RELEASES=self.root/'production-releases';q.CURRENT=self.root/'production-current';q.STATE=self.root/'shared/production-evidence';q.STATE.mkdir(parents=True);self.sha='a'*40
  q.LEGACY=self.root/'public_html';q.LEGACY.mkdir();(q.LEGACY/'index.html').write_text('legacy')
  q.ORIGINAL=self.root/'baseline.conf';q.DESIRED=self.root/'production.conf';q.NGINX=self.root/'active.conf'
  for p in [q.ORIGINAL,q.DESIRED,q.NGINX]:p.write_text('fixture config')
  self.fixture=b'<meta name="robots" content="index, follow">fixture'
  self.request=patch.object(q,'request',return_value=(200,{},self.fixture));self.request.start()
  self.edge=patch.object(q,'edge_verify');self.edge.start()
 def tearDown(self):
  self.request.stop();self.edge.stop()
  for p in self.root.rglob('*'):
   if not p.is_symlink():os.chmod(p,0o700 if p.is_dir() else 0o600)
  self.temp.cleanup()
 def package(self,extra=None):
  data=self.fixture;m={'environment':'production','sourceCommit':self.sha,'config':{'analytics':'disabled','indexable':True,'contact':'calendly'},'files':[{'path':'index.html','bytes':len(data),'sha256':q.digest(data)}]};p=self.root/'candidate.tar.gz'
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
  def http(info,auth=None):
   if info['identity']==new['identity']:raise RuntimeError('simulated HTTP failure')
  with patch.object(q,'http_verify',side_effect=http):
   with self.assertRaisesRegex(RuntimeError,'simulated HTTP failure'):q.deploy(q.Adapter(),new['release'],old['identity'])
  self.assertEqual(q.current()['identity'],old['identity']);self.assertTrue(new['release'].exists())
 def test_success_receipt_and_retention(self):
  p,h=self.package();old=q.install(p,self.sha,h);q.switch(old['release'])
  self.sha='b'*40;p,h=self.package();new=q.install(p,self.sha,h)
  with patch.object(q,'http_verify'):
   result=q.deploy(q.Adapter(),new['release'],old['identity'])
  self.assertEqual(q.current()['identity'],new['identity']);self.assertEqual(q.verify(old['release'])['identity'],old['identity'])
  self.assertEqual(json.loads((q.STATE/(result['transaction_id']+'.json')).read_text()),result)
 def test_real_lock_contention(self):
  with q.locked():
   with self.assertRaises(BlockingIOError):
    with q.locked():pass
 def test_initial_legacy_identity_and_no_root_changes(self):
  before=(q.LEGACY/'index.html').read_bytes();r=q.initialize();self.assertTrue(r['identity'].startswith('legacy:'));self.assertEqual(q.current()['identity'],r['identity']);self.assertEqual((q.LEGACY/'index.html').read_bytes(),before)
 def test_legacy_drift_rejected(self):
  q.initialize();(q.LEGACY/'index.html').write_text('changed')
  with self.assertRaises(Exception):q.legacy()
 def test_initial_config_drift_rejected(self):
  q.NGINX.write_text('unexpected')
  with self.assertRaises(Exception):q.initialize()
 def test_nginx_test_failure_restores_config(self):
  q.DESIRED.write_text('new config')
  import subprocess
  with patch.object(q.subprocess,'run',side_effect=[subprocess.CalledProcessError(1,'nginx'),None,None]):
   with self.assertRaises(subprocess.CalledProcessError):q.configure(q.DESIRED)
  self.assertEqual(q.NGINX.read_bytes(),q.ORIGINAL.read_bytes())
 def test_failure_rolls_back_to_original_physical_root(self):
  old=q.initialize();p,h=self.package();new=q.install(p,self.sha,h)
  with patch.object(q.Adapter,'validate_activated',side_effect=RuntimeError('edge failure')),patch.object(q.Adapter,'validate_rollback'):
   with self.assertRaisesRegex(RuntimeError,'edge failure'):q.deploy(q.Adapter(),new['release'],old['identity'])
  self.assertEqual(q.CURRENT.resolve(),q.LEGACY);self.assertEqual(q.current()['identity'],old['identity'])
 def test_config_transition_and_rollback(self):
  old=q.initialize();q.DESIRED.write_text('new config');p,h=self.package();new=q.install(p,self.sha,h)
  with patch.object(q.subprocess,'run'),patch.object(q.Adapter,'validate_activated',side_effect=RuntimeError('critical failure')),patch.object(q.Adapter,'validate_rollback'):
   with self.assertRaises(RuntimeError):q.deploy(q.Adapter(),new['release'],old['identity'])
  self.assertEqual(q.NGINX.read_bytes(),q.ORIGINAL.read_bytes());self.assertEqual(q.current()['identity'],old['identity'])
 def test_edge_failure_restores_previous_immutable_release(self):
  p,h=self.package();old=q.install(p,self.sha,h);q.switch(old['release']);self.sha='b'*40;p,h=self.package();new=q.install(p,self.sha,h)
  with patch.object(q,'http_verify'),patch.object(q,'edge_verify',side_effect=[RuntimeError('edge failure'),None]):
   with self.assertRaisesRegex(RuntimeError,'edge failure'):q.deploy(q.Adapter(),new['release'],old['identity'])
  self.assertEqual(q.current()['identity'],old['identity'])
if __name__=='__main__':unittest.main()
