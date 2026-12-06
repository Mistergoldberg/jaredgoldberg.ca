#!/usr/bin/env python3
"""Manual/deployment-invoked encrypted B2 backup. Never activates or schedules a site."""
import argparse
import base64
import contextlib
import datetime
import fcntl
import hashlib
import json
import os
from pathlib import Path
import selectors
import shlex
import shutil
import subprocess
import sys
import tarfile
import urllib.parse
import urllib.request
import urllib.error
import uuid

import preflight as p
import snapshot as s

SSH = ['ssh', '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes', '-o', 'ConnectTimeout=15', 'duchamped-prod']
DEFAULT_STATE = Path.home() / '.local/state/jg-backup'


def run(command, **kwargs):
    result = subprocess.run(command, stderr=subprocess.PIPE, **kwargs)
    if result.returncode != 0:
        # Only our own fixed diagnostic vocabulary may cross the private boundary.
        safe = [line for line in result.stderr.decode(errors='replace').splitlines() if line.startswith('SNAPSHOT_HOLD: ')]
        if safe: raise s.Invalid(safe[0])
    s.check(result.returncode == 0, 'Subprocess failed; private output suppressed.')
    return result


def durable_json(path, value):
    p.write_private(path, value)
    fd = os.open(Path(path).parent, os.O_RDONLY)
    try: os.fsync(fd)
    finally: os.close(fd)


@contextlib.contextmanager
def local_lock(path):
    fd = os.open(path, os.O_RDWR | os.O_CREAT | os.O_NOFOLLOW, 0o600)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield
    finally:
        os.close(fd)


class RemoteLock:
    def __enter__(self):
        code = "import os,fcntl,sys; fd=os.open('/run/lock/jaredgoldberg-ca-deploy.lock',os.O_RDWR|os.O_CREAT|os.O_NOFOLLOW,0o600); fcntl.flock(fd,fcntl.LOCK_EX|fcntl.LOCK_NB); print('JG_LOCKED',flush=True); sys.stdin.buffer.read()"
        self.process = subprocess.Popen(SSH + ['sudo -n python3 -c ' + shlex.quote(code)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        ready = selectors.DefaultSelector(); ready.register(self.process.stdout, selectors.EVENT_READ)
        try:
            s.check(bool(ready.select(20)), 'Production deployment lock timed out.')
            s.check(self.process.stdout.readline().strip() == b'JG_LOCKED', 'Production deployment lock contention or unavailable access.')
        except BaseException:
            self.__exit__(None, None, None)
            raise
        finally: ready.close()
        return self

    def check(self):
        s.check(self.process.poll() is None, 'Production deployment lock connection was lost.')

    def __exit__(self, *args):
        if self.process.stdin: self.process.stdin.close()
        try: self.process.wait(timeout=10)
        except subprocess.TimeoutExpired: self.process.terminate(); self.process.wait(timeout=10)
        self.process.stdout.close()


def remote(command, metadata=None, output=None):
    # Source and private metadata travel over SSH stdin, never command arguments.
    wrapper = "import json,sys,tempfile,pathlib,subprocess; p=json.load(sys.stdin)\nwith tempfile.TemporaryDirectory(prefix='jg-backup-tool-') as d:\n f=pathlib.Path(d)/'snapshot.py';f.write_text(p['code']);r=subprocess.run(['python3',str(f),p['command']],input=json.dumps(p['metadata']).encode());sys.exit(r.returncode)"
    payload = json.dumps({'code': Path(s.__file__).read_text(), 'command': command, 'metadata': metadata or {}}).encode()
    return run(SSH + ['sudo -n python3 -c ' + shlex.quote(wrapper)], input=payload, stdout=output or subprocess.PIPE)


def current():
    return json.loads(remote('identity').stdout)


def cloudflare_export(path):
    p.check_private(path)
    data = json.loads(path.read_text())
    s.check(data['zone']['name'] == 'jaredgoldberg.ca' and data['read_only'] is True, 'Wrong Cloudflare export scope.')
    observed = datetime.datetime.fromisoformat(data['observed_at_utc'].replace('Z', '+00:00'))
    s.check(0 <= (datetime.datetime.now(datetime.timezone.utc) - observed).total_seconds() <= 86400, 'Cloudflare export must be refreshed within 24 hours before deployment.')
    for name in ('dns_records', 'settings', 'page_rules', 'rulesets', 'workers_routes'):
        s.check(data[name]['success'] is True, 'Incomplete Cloudflare export.')
        pagination = data[name].get('result_info') or {}
        if 'total_count' in pagination:
            s.check(pagination['total_count'] == len(data[name]['result']), 'Incomplete Cloudflare pagination.')
    s.check(data['dns_records']['result_info']['total_count'] == len(data['dns_records']['result']), 'Incomplete DNS pagination.')
    s.check(len(data['ruleset_details']) == len(data['rulesets']['result']) and all(r['success'] for r in data['ruleset_details']), 'Incomplete Cloudflare rulesets.')
    return data


class B2:
    def __init__(self, config, for_restore=False):
        self.preflight = None if for_restore else p.discover(config)
        basic = base64.b64encode((config['application_key_id'] + ':' + config['application_key']).encode()).decode()
        self.auth = p.api('https://api.backblazeb2.com/b2api/v4/b2_authorize_account', 'Basic ' + basic)
        if for_restore:
            self.storage = self.auth['apiInfo']['storageApi']
            allowed = self.storage['allowed']; buckets = allowed.get('buckets')
            s.check(isinstance(buckets, list) and len(buckets) == 1
                    and buckets[0]['name'] == config['bucket_name'] and 'readFiles' in allowed['capabilities']
                    and p.OBJECT.startswith(allowed.get('namePrefix') or ''), 'Recovery key scope does not match the backup bucket.')
            self.bucket_id = buckets[0]['id']
            for field in ('apiUrl', 'downloadUrl', 's3ApiUrl'): p.safe_endpoint(self.storage[field])
        else:
            self.storage, self.bucket_id, _ = p.inspect_scope(self.auth, config)

    def call(self, name, body):
        return p.api(p.safe_endpoint(self.storage['apiUrl']) + '/b2api/v4/' + name, self.auth['authorizationToken'], body)

    def upload(self, path):
        # This site is small; bounded single-part upload fails closed instead of
        # allocating unbounded memory or silently introducing multipart retention.
        s.check(path.stat().st_size < 512 * 1024 * 1024, 'Snapshot exceeds reviewed single-part limit.')
        data = path.read_bytes()
        sha1, sha256 = hashlib.sha1(data).hexdigest(), hashlib.sha256(data).hexdigest()
        upload = self.call('b2_get_upload_url', {'bucketId': self.bucket_id})
        parsed = urllib.parse.urlsplit(upload['uploadUrl'])
        s.check(parsed.scheme == 'https' and parsed.hostname
                and parsed.hostname.endswith(('.backblazeb2.com', '.backblaze.com'))
                and not parsed.username and not parsed.password and parsed.port in (None, 443), 'Invalid authenticated upload endpoint.')
        request = urllib.request.Request(upload['uploadUrl'], data=data, method='POST', headers={
            'Authorization': upload['authorizationToken'], 'Content-Type': 'application/octet-stream',
            'Content-Length': str(len(data)), 'X-Bz-File-Name': urllib.parse.quote(p.OBJECT),
            'X-Bz-Content-Sha1': sha1, 'X-Bz-Info-ciphertext-sha256': sha256})
        with urllib.request.build_opener(p.NoRedirect(), urllib.request.ProxyHandler({})).open(request, timeout=120) as response:
            receipt = json.load(response)
        s.check(receipt['fileName'] == p.OBJECT and receipt['bucketId'] == self.bucket_id
                and receipt['contentLength'] == len(data) and receipt['contentSha1'] == sha1,
                'Remote upload size/integrity mismatch.')
        info = self.call('b2_get_file_info', {'fileId': receipt['fileId']})
        s.check(info['contentLength'] == len(data) and info['contentSha1'] == sha1
                and info['fileName'] == p.OBJECT and info['bucketId'] == self.bucket_id,
                'Independent remote file-info mismatch.')
        return {'file_id': receipt['fileId'], 'size': len(data), 'sha1': sha1, 'sha256': sha256, 'object_name': p.OBJECT}

    def download(self, uploaded, destination):
        url = p.safe_endpoint(self.storage['downloadUrl']) + '/b2api/v4/b2_download_file_by_id?fileId=' + urllib.parse.quote(uploaded['file_id'])
        request = urllib.request.Request(url, headers={'Authorization': self.auth['authorizationToken']})
        with urllib.request.build_opener(p.NoRedirect(), urllib.request.ProxyHandler({})).open(request, timeout=120) as response:
            s.check(response.headers['X-Bz-File-Id'] == uploaded['file_id']
                    and int(response.headers['Content-Length']) == uploaded['size']
                    and response.headers['X-Bz-Content-Sha1'] == uploaded['sha1'], 'Remote download headers mismatch.')
            with open(destination, 'xb') as output: shutil.copyfileobj(response, output)
        s.check(destination.stat().st_size == uploaded['size'] and s.digest_file(destination) == uploaded['sha256'], 'Remote ciphertext checksum mismatch.')


def encrypt_verify_upload(archive, directory, age, identity, transport, expected, lock_check=lambda: None):
    p.check_private(identity)
    verified_source = s.verify(archive, expected_identity=expected)
    recipient = run([str(age.parent / 'age-keygen'), '-y', str(identity)], stdout=subprocess.PIPE).stdout.decode().strip()
    encrypted = directory / p.OBJECT
    run([str(age), '-r', recipient, '-o', str(encrypted), str(archive)], stdout=subprocess.DEVNULL)
    # Full local decryption and extraction must pass before replacing the remote object.
    local_plain = directory / 'local-verified.tar.gz'
    run([str(age), '-d', '-i', str(identity), '-o', str(local_plain), str(encrypted)], stdout=subprocess.DEVNULL)
    s.check(s.digest_file(local_plain) == s.digest_file(archive), 'Local encryption round-trip mismatch.')
    local_result = s.verify(local_plain, directory / 'local-restoration', expected_identity=expected)
    lock_check()
    uploaded = transport.upload(encrypted)
    # Preserve upload identity immediately for reconciliation if download/restore fails.
    durable_json(directory / 'upload-pending.json', uploaded)
    downloaded = directory / 'remote-downloaded.age'
    transport.download(uploaded, downloaded)
    s.check(s.digest_file(downloaded) == s.digest_file(encrypted), 'Downloaded encrypted archive mismatch.')
    restored_archive = directory / 'remote-restored.tar.gz'
    run([str(age), '-d', '-i', str(identity), '-o', str(restored_archive), str(downloaded)], stdout=subprocess.DEVNULL)
    s.check(s.digest_file(restored_archive) == s.digest_file(archive), 'Remote decrypted archive mismatch.')
    restored = s.verify(restored_archive, directory / 'remote-restoration', expected_identity=expected)
    s.check(restored['manifest_sha256'] == verified_source['manifest_sha256'] == local_result['manifest_sha256'], 'Remote recovery manifest mismatch.')
    lock_check()
    return {'upload': uploaded, 'restore': restored, 'independent_workstation_key_used': True,
            'verified_local_predecessor': str(archive), 'verified_local_ciphertext': str(encrypted)}


def backup_locked(config, state, expected, lock, transport=None, transaction_id=None):
    lock.check()
    source = current()
    s.check(source['identity'] == expected, 'Current production identity changed.')
    s.space(state, source['bytes'] * 8 + 64 * 1024 * 1024)
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    directory = state / stamp; directory.mkdir(mode=0o700)
    private = p.DEFAULT_CONFIG.parent
    cloudflare = cloudflare_export(private / 'cloudflare.json')
    transport = transport or B2(config)
    metadata = {'cloudflare': cloudflare, 'bucket-policy': transport.preflight,
                'recovery-instructions': {name: (Path(__file__).parents[2] / 'docs/backup' / name).read_text()
                                          for name in ('ARCHITECTURE.md', 'RESTORE.md', 'SECURITY.md')},
                'deployment': {'procedure': (Path(__file__).parents[2] / 'docs/release/DEPLOYMENT.md').read_text(),
                               'root_layout': 'physical-public_html', 'activation_performed': False,
                               'tool_sha256': {name: s.digest_file(Path(__file__).parent / name) for name in ('backup.py', 'snapshot.py', 'preflight.py')},
                               'expected_predecessor': expected}}
    archive = directory / 'predecessor.tar.gz'
    with open(archive, 'xb') as output: remote('capture', metadata, output)
    lock.check()
    s.check(current()['identity'] == expected, 'Production drifted after snapshot.')
    result = encrypt_verify_upload(archive, directory, private / 'tools/age', private / 'recovery.agekey', transport, expected, lock.check)
    s.check(current()['identity'] == expected, 'Production drifted during backup verification.')
    receipt = {'schema': 1, 'gate': 'PASS', 'completed_at_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(),
               'production_identity': expected, 'preflight': transport.preflight, **result,
               'transaction_id': transaction_id or str(uuid.uuid4()),
               'receipt_path': str(directory / 'backup-receipt.json'),
               'activation_performed': False, 'post_deployment_backup': False}
    durable_json(directory / 'backup-receipt.json', receipt)
    return receipt


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['manual', 'identity'])
    parser.add_argument('--expected-identity')
    parser.add_argument('--state', type=Path, default=DEFAULT_STATE)
    args = parser.parse_args(); os.umask(0o077)
    try:
        state = p.check_location(args.state); state.mkdir(mode=0o700, parents=True, exist_ok=True); p.check_private(state, directory=True)
        with local_lock(state / 'operation.lock'), RemoteLock() as lock:
            expected = current()['identity']
            if args.command == 'identity': print(expected); return 0
            if args.expected_identity: s.check(args.expected_identity == expected, 'Expected production identity mismatch.')
            result = backup_locked(p.read_config(p.DEFAULT_CONFIG), state, expected, lock)
            print(json.dumps({'gate': result['gate'], 'production_identity': expected,
                              'ciphertext_bytes': result['upload']['size'], 'restored_entries': result['restore']['entries'],
                              'receipt_directory': str(Path(result['verified_local_predecessor']).parent), 'activation_performed': False}))
        return 0
    except (s.Invalid, p.Hold) as error:
        print('HOLD: ' + str(error) + ' No activation performed; private predecessors retained.', file=sys.stderr)
        return 2
    except (OSError, ValueError, KeyError, TypeError, EOFError, tarfile.TarError, subprocess.SubprocessError, urllib.error.URLError):
        print('HOLD: Backup failed. No activation performed. Private predecessors retained; inspect the failed phase securely.', file=sys.stderr)
        return 2


if __name__ == '__main__': sys.exit(main())
