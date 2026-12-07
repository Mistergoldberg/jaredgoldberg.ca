"""Real age/archive tests with an isolated in-memory B2 transport and local activation."""
import contextlib
import datetime
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import patch
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts/backup'))
import backup as b
import snapshot as s
import historical_release_gate as gate  # Completed JG-BACKUP-01 contract, retained as historical regression.

AGE = Path(os.environ.get('JG_TEST_AGE', shutil.which('age') or str(Path.home() / '.config/jg-backup/tools/age')))


class MemoryB2:
    def __init__(self, failure=None): self.failure, self.calls, self.data = failure, [], None
    def upload(self, path):
        self.calls.append('upload')
        if self.failure == 'credentials': raise PermissionError('simulated credentials unavailable')
        if self.failure == 'interrupted': raise ConnectionError('simulated upload interrupted after partial write')
        self.data = path.read_bytes()
        return {'file_id': 'fixture-version', 'object_name': b.p.OBJECT, 'size': len(self.data),
                'sha256': hashlib.sha256(self.data).hexdigest(), 'sha1': hashlib.sha1(self.data).hexdigest()}
    def download(self, uploaded, path):
        self.calls.append('download')
        data = self.data if self.failure != 'remote-corruption' else self.data[:-8] + b'corrupt!'
        path.write_bytes(data)


class Lock:
    def check(self): pass


class RecoveryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not AGE.exists(): raise RuntimeError('Set JG_TEST_AGE to a verified age binary before running this required suite.')

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(); self.root = Path(self.tmp.name).resolve()
        self.source = self.root / 'production'; self.source.mkdir()
        (self.source / 'money').mkdir(); (self.source / 'money/index.html').write_text('fixture student resource placeholder')
        (self.source / '.hidden').write_bytes(b'include hidden files')
        (self.source / 'index.html').write_bytes(b'predecessor homepage')
        (self.source / 'linked-home').symlink_to('index.html')
        self.config = self.root / 'vhost.conf'; self.config.write_text('server { root /example; }')
        self.sources = [str(self.source), str(self.config)]
        self.archive = self.root / 'predecessor.tar.gz'
        self.manifest = s.capture(self.sources, {'fixture': {'no_real_private_material': True}}, self.archive)
        self.identity = self.root / 'fixture.agekey'
        result = subprocess.run([str(AGE.parent / 'age-keygen'), '-o', str(self.identity)], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
        self.assertEqual(result.returncode, 0); self.identity.chmod(0o600)
        self.expected = self.manifest['production_identity']

    def tearDown(self): self.tmp.cleanup()

    def operation(self, transport):
        out = self.root / 'run'; out.mkdir(mode=0o700)
        return b.encrypt_verify_upload(self.archive, out, AGE, self.identity, transport, self.expected)

    def mutate_archive(self, operation):
        rewritten = self.root / 'modified.tar.gz'
        with tarfile.open(self.archive) as old, tarfile.open(rewritten, 'w:gz', format=tarfile.PAX_FORMAT) as new:
            for member in old.getmembers():
                data = old.extractfile(member).read() if member.isfile() else None
                member, data = operation(member, data)
                new.addfile(member, io.BytesIO(data) if data is not None else None)
        return rewritten

    def test_successful_encryption_upload_download_restore_and_key_independence(self):
        transport = MemoryB2(); result = self.operation(transport)
        self.assertEqual(transport.calls, ['upload', 'download'])
        self.assertTrue(result['restore']['restoration_extracted'])
        self.assertTrue(result['restore']['numeric_ownership_metadata_verified'])
        self.assertTrue(result['independent_workstation_key_used'])
        self.assertNotIn(b'fixture student resource', transport.data)
        self.assertEqual(result['restore']['production_identity'], self.expected)
        self.assertTrue(self.archive.exists())

    def test_restoration_without_original_root(self):
        self.source.rename(self.root / 'unavailable-source'); self.config.rename(self.root / 'unavailable-config')
        result = s.verify(self.archive, self.root / 'restored', expected_identity=self.expected)
        self.assertTrue(result['restoration_extracted'])
        self.assertTrue((self.root / 'restored' / ('rootfs' + str(self.source)) / '.hidden').exists())

    def test_wrong_or_unavailable_credentials(self):
        with self.assertRaises(PermissionError): self.operation(MemoryB2('credentials'))
        self.assertTrue(self.archive.exists())
        self.assertFalse((self.root / 'run/backup-receipt.json').exists())

    def test_interrupted_upload_preserves_verified_predecessor(self):
        with self.assertRaises(ConnectionError): self.operation(MemoryB2('interrupted'))
        s.verify(self.archive, expected_identity=self.expected)
        self.assertTrue((self.root / 'run/local-restoration/MANIFEST.json').exists())
        self.assertFalse((self.root / 'run/backup-receipt.json').exists())

    def test_corrupt_download_rejected(self):
        with self.assertRaises(s.Invalid): self.operation(MemoryB2('remote-corruption'))
        self.assertTrue((self.root / 'run/upload-pending.json').exists())
        self.assertFalse((self.root / 'run/backup-receipt.json').exists())

    def test_archive_corruption(self):
        self.archive.write_bytes(self.archive.read_bytes()[:20])
        with self.assertRaises((tarfile.TarError, EOFError)): s.verify(self.archive)

    def test_checksum_mismatch(self):
        def change(member, data):
            if member.name.endswith('/index.html'):
                data = b'X' * len(data)
            return member, data
        with self.assertRaisesRegex(s.Invalid, 'checksum'): s.verify(self.mutate_archive(change))

    def test_ownership_and_permission_mismatch(self):
        def change(member, data):
            if member.name.endswith('/index.html'): member.uid += 10
            return member, data
        with self.assertRaisesRegex(s.Invalid, 'Ownership'): s.verify(self.mutate_archive(change))

    def test_symlink_mismatch(self):
        def change(member, data):
            if member.issym(): member.linkname = '/etc/passwd'
            return member, data
        with self.assertRaisesRegex(s.Invalid, 'Symlink'): s.verify(self.mutate_archive(change))

    def test_traversal_rejected_before_extraction(self):
        def change(member, data):
            if member.name.endswith('/index.html'): member.name = '../escape'
            return member, data
        with self.assertRaises(s.Invalid): s.verify(self.mutate_archive(change), self.root / 'restored')
        self.assertFalse((self.root / 'restored').exists())

    def test_insufficient_disk_space(self):
        with patch.object(s.shutil, 'disk_usage', return_value=shutil._ntuple_diskusage(100, 100, 0)):
            with self.assertRaisesRegex(s.Invalid, 'disk'): s.capture(self.sources, {}, self.root / 'blocked.tar.gz')
        self.assertFalse((self.root / 'blocked.tar.gz').exists())

    def test_deployment_lock_contention(self):
        with b.local_lock(self.root / 'lock'):
            with self.assertRaises(BlockingIOError):
                with b.local_lock(self.root / 'lock'): self.fail('Contending lock acquired')

    def test_current_drift_rejected(self):
        with self.assertRaisesRegex(s.Invalid, 'predecessor'): s.verify(self.archive, expected_identity='incorrect')

    def test_source_mutation_rejected(self):
        original = s.inventory; calls = []
        def changing(sources):
            calls.append(1)
            if len(calls) > 1: (self.source / 'index.html').write_text('modified during capture')
            return original(sources)
        with patch.object(s, 'inventory', side_effect=changing):
            with self.assertRaisesRegex(s.Invalid, 'changed'): s.capture(self.sources, {}, self.root / 'unstable.tar.gz')

    def adapter(self, failure=None, post_failure=False):
        outer = self
        class Adapter:
            def __init__(self): self.active = outer.expected; self.activated = 0; self.backups = 0; self.rolled_back = 0
            def validate_candidate(self, candidate):
                s.check(candidate.read_bytes() == b'approved candidate', 'Candidate integrity failure.')
            @contextlib.contextmanager
            def lock(self):
                with b.local_lock(outer.root / 'deploy.lock'): yield Lock()
            def identity(self): return self.active
            def backup(self, expected, lock, transaction):
                self.backups += 1
                result = outer.operation(MemoryB2(failure))
                receipt = {'gate': 'PASS', 'production_identity': expected, 'transaction_id': transaction,
                           'completed_at_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(),
                           'receipt_path': str(outer.root / 'run/backup-receipt.json'), **result}
                b.durable_json(Path(receipt['receipt_path']), receipt)
                return receipt
            def activate(self, candidate): self.active = 'candidate'; self.activated += 1
            def validate_activated(self, candidate):
                if post_failure: raise s.Invalid('Simulated post-activation verification failure')
            def rollback(self, expected, receipt): self.active = expected; self.rolled_back += 1
            def validate_rollback(self, expected): s.check(self.active == expected, 'Rollback verification failed.')
        return Adapter()

    def test_backup_failure_prevents_production_activation(self):
        candidate = self.root / 'candidate'; candidate.write_bytes(b'approved candidate')
        adapter = self.adapter('interrupted')
        with self.assertRaises(ConnectionError): gate.deploy(adapter, candidate, self.expected)
        self.assertEqual(adapter.activated, 0); self.assertEqual(adapter.active, self.expected)
        self.assertTrue(self.archive.exists())

    def test_successful_isolated_deployment_retains_predecessor_without_post_backup(self):
        candidate = self.root / 'candidate'; candidate.write_bytes(b'approved candidate')
        adapter = self.adapter(); gate.deploy(adapter, candidate, self.expected)
        self.assertEqual(adapter.activated, 1); self.assertEqual(adapter.backups, 1)
        self.assertTrue(self.archive.exists())

    def test_post_activation_failure_rolls_back_under_same_lock(self):
        candidate = self.root / 'candidate'; candidate.write_bytes(b'approved candidate')
        adapter = self.adapter(post_failure=True)
        with self.assertRaises(s.Invalid): gate.deploy(adapter, candidate, self.expected)
        self.assertEqual(adapter.active, self.expected); self.assertEqual(adapter.rolled_back, 1)
        self.assertEqual(adapter.backups, 1); self.assertTrue(self.archive.exists())

    def test_bad_candidate_never_starts_backup_or_activation(self):
        candidate = self.root / 'candidate'; candidate.write_bytes(b'tampered')
        adapter = self.adapter()
        with self.assertRaises(s.Invalid): gate.deploy(adapter, candidate, self.expected)
        self.assertEqual((adapter.backups, adapter.activated), (0, 0))

    def test_modified_environment_template_stops_snapshot(self):
        (self.source / '.env.example').write_text('EXAMPLE_FIELD=fixture-private-value')
        with self.assertRaisesRegex(s.Invalid, 'credential'): s.capture(self.sources, {}, self.root / 'unsafe.tar.gz')

    def test_missing_recovery_identity_stops_before_upload(self):
        self.identity.rename(self.root / 'unavailable-identity')
        transport = MemoryB2()
        with self.assertRaises(FileNotFoundError): self.operation(transport)
        self.assertEqual(transport.calls, [])


if __name__ == '__main__': unittest.main()
