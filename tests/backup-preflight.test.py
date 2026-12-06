"""Offline policy/credential tests. These are not backup/restore acceptance tests."""
import copy
import datetime
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('preflight', Path(__file__).resolve().parents[1] / 'scripts/backup/preflight.py')
p = importlib.util.module_from_spec(spec)
spec.loader.exec_module(p)


def fixture():
    config = {'bucket_name': 'fixture-bucket', 'application_key_id': 'fixture-id', 'application_key': 'fixture-value'}
    auth = {'accountId': 'fixture-account', 'authorizationToken': 'fixture-session', 'apiInfo': {'storageApi': {
        'allowed': {'buckets': [{'id': 'fixture-bucket-id', 'name': 'fixture-bucket'}],
                    'capabilities': sorted(p.REQUIRED), 'namePrefix': None},
        'apiUrl': 'https://api001.backblazeb2.com', 'downloadUrl': 'https://f001.backblazeb2.com',
        's3ApiUrl': 'https://s3.us-west-001.backblazeb2.com'}}}
    bucket = {'bucketId': 'fixture-bucket-id', 'bucketName': 'fixture-bucket', 'bucketType': 'allPrivate',
              'lifecycleRules': [{'fileNamePrefix': '', 'daysFromHidingToDeleting': 1, 'daysFromUploadingToHiding': None}],
              'fileLockConfiguration': {'isClientAuthorizedToRead': True, 'value': {
                  'isFileLockEnabled': False, 'defaultRetention': {'mode': None, 'period': None}}}}
    return config, auth, bucket


class PreflightTests(unittest.TestCase):
    def test_read_only_discovery_redacts_secrets_and_does_not_pass_recovery(self):
        config, auth, bucket = fixture()
        calls = []
        def request(url, authorization, body=None):
            calls.append((url, body))
            return auth if len(calls) == 1 else {'buckets': [bucket]}
        receipt = p.discover(config, request)
        self.assertEqual([url.rsplit('/', 1)[-1] for url, _ in calls], ['b2_authorize_account', 'b2_list_buckets'])
        self.assertEqual(calls[1][1]['bucketId'], 'fixture-bucket-id')
        self.assertEqual(receipt['s3_endpoint'], auth['apiInfo']['storageApi']['s3ApiUrl'])
        self.assertEqual(receipt['preflight'], 'PASS')
        self.assertEqual(receipt['disaster_recovery_gate'], 'HOLD')
        self.assertFalse(receipt['restore_verified'])
        for secret in ('fixture-id', 'fixture-value', 'fixture-session', 'fixture-account'):
            self.assertNotIn(secret, json.dumps(receipt))

    def test_unrestricted_multi_bucket_wrong_bucket_and_wrong_prefix_rejected(self):
        for change in ({'buckets': None}, {'buckets': []}, {'buckets': [{'id': 'a'}, {'id': 'b'}]},
                       {'buckets': [{'id': 'a', 'name': 'another-site'}]}, {'namePrefix': 'another-site/'}):
            with self.subTest(change=change):
                config, auth, _ = fixture()
                auth['apiInfo']['storageApi']['allowed'].update(change)
                with self.assertRaises(p.Hold): p.inspect_scope(auth, config)

    def test_each_required_capability_is_checked_without_mutation(self):
        for capability in p.REQUIRED:
            config, auth, _ = fixture()
            auth['apiInfo']['storageApi']['allowed']['capabilities'].remove(capability)
            before = copy.deepcopy(auth)
            with self.assertRaisesRegex(p.Hold, capability): p.inspect_scope(auth, config)
            self.assertEqual(auth, before)

    def test_configured_endpoint_mismatch_rejected(self):
        config, auth, _ = fixture()
        config['s3_endpoint'] = 'https://s3.another-region.backblazeb2.com'
        with self.assertRaises(p.Hold): p.inspect_scope(auth, config)

    def test_endpoint_exfiltration_guards(self):
        for value in ('http://api.backblazeb2.com', 'https://evil.example',
                      'https://api.backblazeb2.com.evil.example', 'https://secret@api.backblazeb2.com',
                      'https://api.backblazeb2.com:444', 'https://api.backblazeb2.com/path',
                      'https://api.backblazeb2.com/?secret=x'):
            with self.subTest(endpoint=value), self.assertRaises(p.Hold): p.safe_endpoint(value)

    def test_redirects_never_forward_authorization(self):
        with self.assertRaises(p.Hold): p.NoRedirect().redirect_request(None, None, 302, '', {}, 'https://evil.example')

    def test_unknown_object_lock_rejected(self):
        for lock in ({'isClientAuthorizedToRead': False, 'value': None},
                     {'isClientAuthorizedToRead': True, 'value': {}},
                     {'isClientAuthorizedToRead': True, 'value': {'isFileLockEnabled': False}}):
            _, _, bucket = fixture()
            bucket['fileLockConfiguration'] = lock
            with self.assertRaises(p.Hold): p.inspect_bucket(bucket)

    def test_enabled_retention_recorded_without_disabling_it(self):
        _, _, bucket = fixture()
        lock = bucket['fileLockConfiguration']['value']
        lock.update(isFileLockEnabled=True, defaultRetention={'mode': 'compliance', 'period': {'duration': 30, 'unit': 'days'}})
        self.assertEqual(p.inspect_bucket(bucket)['object_lock'], lock)

    def test_current_object_expiration_and_overlapping_rules_rejected(self):
        _, _, bucket = fixture()
        bucket['lifecycleRules'].append({'fileNamePrefix': 'jaredgoldberg', 'daysFromUploadingToHiding': 30})
        with self.assertRaises(p.Hold): p.inspect_bucket(bucket)

    def test_missing_nonmatching_or_different_retention_rejected(self):
        for rules in ([], [{'fileNamePrefix': 'other/', 'daysFromHidingToDeleting': 1}],
                      [{'fileNamePrefix': '', 'daysFromHidingToDeleting': 30}]):
            _, _, bucket = fixture()
            bucket['lifecycleRules'] = rules
            with self.assertRaises(p.Hold): p.inspect_bucket(bucket)

    def test_public_bucket_rejected(self):
        _, _, bucket = fixture()
        bucket['bucketType'] = 'allPublic'
        with self.assertRaises(p.Hold): p.inspect_bucket(bucket)

    def test_private_file_permissions_missing_credentials_and_no_overwrite(self):
        with tempfile.TemporaryDirectory() as directory:
            directory = Path(directory).resolve()
            directory.chmod(0o700)
            path = directory / 'credentials.json'
            with self.assertRaises(OSError): p.read_config(path)
            config, _, _ = fixture()
            p.write_private(path, config)
            self.assertEqual(p.read_config(path), config)
            with self.assertRaises(FileExistsError): p.write_private(path, {'replacement': True})
            path.chmod(0o644)
            with self.assertRaises(p.Hold): p.read_config(path)
            path.chmod(0o600)
            directory.chmod(0o755)
            with self.assertRaises(p.Hold): p.read_config(path)

    def test_git_and_symlink_locations_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            private = root / 'private'
            private.mkdir(mode=0o700)
            (root / 'alias').symlink_to(private, target_is_directory=True)
            with self.assertRaises(p.Hold): p.check_location(root / 'alias' / 'credentials.json')
            (root / '.git').mkdir()
            with self.assertRaises(p.Hold): p.check_location(private / 'credentials.json')

    def test_wrong_remote_bucket_rejected(self):
        config, auth, bucket = fixture()
        bucket['bucketName'] = 'another-site'
        def request(url, authorization, body=None):
            return auth if body is None else {'buckets': [bucket]}
        with self.assertRaises(p.Hold): p.discover(config, request)

    def test_bad_credentials_abort_before_bucket_inspection(self):
        config, _, _ = fixture()
        calls = []
        def request(url, authorization, body=None):
            calls.append(url)
            raise p.Hold('B2 request failed (HTTP 401); credentials and response body suppressed.')
        with self.assertRaisesRegex(p.Hold, '401'): p.discover(config, request)
        self.assertEqual(len(calls), 1)

    def test_owner_confirmation_preserves_evidence_source_without_broadening_key(self):
        config, auth, bucket = fixture()
        auth['apiInfo']['storageApi']['allowed']['capabilities'].remove('readBucketRetentions')
        config['object_lock_observation'] = {'bucket_name': config['bucket_name'], 'source': 'owner-confirmed-dashboard',
            'isFileLockEnabled': False, 'observed_at_utc': datetime.datetime.now(datetime.timezone.utc).isoformat()}
        bucket['fileLockConfiguration'] = {'isClientAuthorizedToRead': False, 'value': None}
        p.inspect_scope(auth, config)
        result = p.inspect_bucket(bucket, p.object_lock_observation(config))
        self.assertEqual(result['object_lock_source'], 'owner-confirmed-dashboard')
        self.assertNotIn('readBucketRetentions', auth['apiInfo']['storageApi']['allowed']['capabilities'])
        config['object_lock_observation']['observed_at_utc'] = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=2)).isoformat()
        with self.assertRaisesRegex(p.Hold, 'Refresh'): p.inspect_scope(auth, config)


if __name__ == '__main__':
    unittest.main()
