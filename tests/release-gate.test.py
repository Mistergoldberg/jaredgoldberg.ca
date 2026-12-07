"""Isolated activation contract: no B2 module, credentials, network or backup receipt."""
import contextlib
import importlib.util
from pathlib import Path
import tempfile
import unittest
spec=importlib.util.spec_from_file_location('gate',Path(__file__).resolve().parents[1]/'scripts/backup/release_gate.py')
g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)

class Lock:
 def __init__(self,a):self.a=a
 def check(self):
  if not self.a.locked:raise g.ReleaseError('Lock lost')
class Adapter:
 def __init__(self):self.active='old';self.locked=False;self.events=[];self.fail=False;self.old=True;self.bad=False;self.contend=False
 def validate_candidate(self,c):
  if self.bad:raise g.ReleaseError('Invalid candidate')
  return c
 @contextlib.contextmanager
 def lock(self):
  if self.contend:raise BlockingIOError('Contended')
  self.locked=True
  try:yield Lock(self)
  finally:self.locked=False
 def identity(self):return self.active
 def verify_predecessor(self,p):
  if not self.old:raise g.ReleaseError('Predecessor corrupt')
  return p
 def activate(self,c):assert self.locked;self.events.append('activate');self.active=c
 def validate_activated(self,c):
  if self.fail:raise g.ReleaseError('HTTP verification failed')
 def rollback(self,p):assert self.locked;self.events.append('rollback');self.active=p
 def validate_rollback(self,p):assert self.active==p
 def record_success(self,result):assert self.locked
 def backup(self,*args):raise AssertionError('Backup must never be invoked')
class Tests(unittest.TestCase):
 def test_no_backup_receipt_or_credentials(self):
  a=Adapter();r=g.deploy(a,'new','old');self.assertEqual(r['status'],'PASS');self.assertTrue(a.old);self.assertEqual(a.events,['activate'])
 def test_failure_rolls_back_under_lock(self):
  a=Adapter();a.fail=True
  with self.assertRaises(g.ReleaseError):g.deploy(a,'new','old')
  self.assertEqual(a.active,'old');self.assertEqual(a.events,['activate','rollback'])
 def test_wrong_predecessor(self):
  a=Adapter()
  with self.assertRaises(g.ReleaseError):g.deploy(a,'new','unexpected')
  self.assertFalse(a.events)
 def test_bad_candidate(self):
  a=Adapter();a.bad=True
  with self.assertRaises(g.ReleaseError):g.deploy(a,'new','old')
  self.assertFalse(a.events)
 def test_missing_retained_release(self):
  a=Adapter();a.old=False
  with self.assertRaises(g.ReleaseError):g.deploy(a,'new','old')
  self.assertFalse(a.events)
 def test_lock_contention(self):
  a=Adapter();a.contend=True
  with self.assertRaises(BlockingIOError):g.deploy(a,'new','old')
  self.assertFalse(a.events)
 def test_candidate_drift(self):
  a=Adapter();calls=[]
  def candidate(c):calls.append(1);return 'new' if len(calls)==1 else 'changed'
  a.validate_candidate=candidate
  with self.assertRaises(g.ReleaseError):g.deploy(a,'new','old')
  self.assertFalse(a.events)
if __name__=='__main__':unittest.main()
