#!/usr/bin/env python3
"""Secure credential enrollment and read-only B2 discovery. No backup or deployment."""
import argparse
import base64
import datetime
import getpass
import json
import os
from pathlib import Path
import stat
import sys
import uuid
import urllib.error
import urllib.parse
import urllib.request

OBJECT = 'jaredgoldberg-ca-production-latest.tar.gz.age'
DEFAULT_CONFIG = Path.home() / '.config/jg-backup/credentials.json'
REQUIRED = {'listBuckets', 'readBucketRetentions', 'readFiles', 'writeFiles'}


class Hold(Exception):
    """A safe, non-secret reason for refusing to proceed."""


def require(condition, message):
    if not condition:
        raise Hold(message)


def check_location(path):
    path = Path(os.path.abspath(path))
    for ancestor in (path, *path.parents):
        require(not ancestor.is_symlink(), 'Configuration path must not contain symlinks.')
        require(not (ancestor / '.git').exists(), 'Private configuration must be outside every Git checkout.')
    return path


def check_private(path, directory=False):
    info = path.lstat()
    require(stat.S_ISDIR(info.st_mode) if directory else stat.S_ISREG(info.st_mode),
            'Expected a regular private file or directory, not a link or special file.')
    require(info.st_uid == os.getuid(), 'Private configuration must belong to the current user.')
    require(stat.S_IMODE(info.st_mode) == (0o700 if directory else 0o600),
            'Private directory must be mode 0700 and private files mode 0600.')


def write_private(path, data):
    # Exclusive creation: never overwrite credentials or an earlier evidence receipt.
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
    with os.fdopen(fd, 'w') as output:
        json.dump(data, output, indent=2, sort_keys=True)
        output.write('\n')
        output.flush()
        os.fsync(output.fileno())


def enroll(path):
    require(sys.stdin.isatty() and sys.stderr.isatty(), 'Enrollment requires a private interactive terminal.')
    path = check_location(path)
    require(not path.exists(), 'Configuration already exists; refusing to overwrite it.')
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    check_private(path.parent, directory=True)
    # getpass prevents terminal echo; values never appear in argv or environment variables.
    key_id = getpass.getpass('Application key ID (hidden): ').strip()
    key = getpass.getpass('Application key (hidden): ').strip()
    require(bool(key_id and key), 'Both application-key fields are required.')
    basic = base64.b64encode((key_id + ':' + key).encode()).decode()
    auth = api('https://api.backblazeb2.com/b2api/v4/b2_authorize_account', 'Basic ' + basic)
    storage = auth['apiInfo']['storageApi']
    buckets = storage['allowed'].get('buckets')
    require(isinstance(buckets, list) and len(buckets) == 1 and buckets[0].get('name'),
            'Expected one named, dedicated bucket in application-key scope. No configuration saved.')
    config = {'bucket_name': buckets[0]['name'], 's3_endpoint': safe_endpoint(storage['s3ApiUrl']),
              'application_key_id': key_id, 'application_key': key}
    # Store valid bucket-scoped credentials even if later inspection needs a missing
    # read capability. Never change or recreate the application key automatically.
    write_private(path, config)


def read_config(path):
    path = check_location(path)
    check_private(path.parent, directory=True)
    check_private(path)
    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW)
    with os.fdopen(fd) as source:
        info = os.fstat(source.fileno())
        require(stat.S_ISREG(info.st_mode) and info.st_uid == os.getuid()
                and stat.S_IMODE(info.st_mode) == 0o600, 'Unsafe credential file.')
        config = json.load(source)
    for key in ('bucket_name', 'application_key_id', 'application_key'):
        require(isinstance(config.get(key), str) and bool(config[key]), 'Incomplete credential configuration.')
    return config


def safe_endpoint(value):
    parsed = urllib.parse.urlsplit(value)
    require(parsed.scheme == 'https' and parsed.hostname is not None
            and parsed.hostname.endswith('.backblazeb2.com')
            and parsed.username is None and parsed.password is None
            and parsed.port in (None, 443) and parsed.path in ('', '/')
            and not parsed.query and not parsed.fragment, 'Untrusted B2 endpoint rejected.')
    return value.rstrip('/')


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise Hold('B2 redirect refused; credentials were not forwarded.')


def api(url, authorization, body=None):
    # Only the fixed authorization endpoint and B2-returned, validated hostnames are used.
    parsed = urllib.parse.urlsplit(url)
    safe_endpoint(f'{parsed.scheme}://{parsed.netloc}')
    data = None if body is None else json.dumps(body).encode()
    request = urllib.request.Request(url, data=data, headers={
        'Authorization': authorization, 'Content-Type': 'application/json'})
    opener = urllib.request.build_opener(NoRedirect(), urllib.request.ProxyHandler({}))
    try:
        with opener.open(request, timeout=30) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        # Do not log request headers, raw response bodies or exception reprs.
        raise Hold(f'B2 request failed (HTTP {error.code}); credentials and response body suppressed.') from None
    except (urllib.error.URLError, TimeoutError, ValueError):
        raise Hold('B2 network, timeout or response-format failure; details suppressed.') from None


def inspect_scope(auth, config):
    storage = auth['apiInfo']['storageApi']
    allowed = storage['allowed']
    buckets = allowed.get('buckets')
    require(isinstance(buckets, list) and len(buckets) == 1,
            'Application key must be restricted to the one dedicated bucket.')
    bucket = buckets[0]
    require(bool(bucket.get('id')), 'Authorization omitted the restricted bucket ID.')
    require(bucket.get('name') in (None, config['bucket_name']), 'Configured bucket differs from application-key scope.')
    capabilities = set(allowed['capabilities'])
    missing = REQUIRED - capabilities
    if missing == {'readBucketRetentions'} and object_lock_observation(config):
        missing = set()
    require(not missing, 'Missing capabilities: ' + ', '.join(sorted(missing)) + '. No permissions changed.')
    prefix = allowed.get('namePrefix') or ''
    require(OBJECT.startswith(prefix), 'Application-key prefix excludes the fixed backup object name.')
    for field in ('apiUrl', 'downloadUrl', 's3ApiUrl'):
        safe_endpoint(storage[field])
    if config.get('s3_endpoint'):
        require(safe_endpoint(config['s3_endpoint']) == safe_endpoint(storage['s3ApiUrl']),
                'Configured endpoint differs from authenticated B2 endpoint.')
    return storage, bucket['id'], capabilities


def object_lock_observation(config):
    observation = config.get('object_lock_observation')
    if not observation:
        return None
    require(observation['bucket_name'] == config['bucket_name']
            and observation['source'] == 'owner-confirmed-dashboard'
            and observation['isFileLockEnabled'] is False,
            'Invalid independent Object Lock observation.')
    observed = datetime.datetime.fromisoformat(observation['observed_at_utc'])
    require(observed.tzinfo is not None, 'Object Lock observation needs a UTC timestamp.')
    age = (datetime.datetime.now(datetime.timezone.utc) - observed).total_seconds()
    require(0 <= age <= 86400, 'Refresh the independent Object Lock observation; maximum age is 24 hours.')
    return {'isFileLockEnabled': False, 'defaultRetention': {'mode': None, 'period': None}}


def inspect_bucket(bucket, observation=None):
    require(bucket['bucketType'] == 'allPrivate', 'Dedicated backup bucket must be private.')
    rules = bucket['lifecycleRules']
    matches = [r for r in rules if OBJECT.startswith(r['fileNamePrefix'])]
    require(bool(matches), 'No lifecycle rule matches the fixed backup name.')
    require(all(r.get('daysFromUploadingToHiding') is None for r in matches),
            'A matching rule would expire the latest backup without a replacement.')
    expiration = [r['daysFromHidingToDeleting'] for r in matches if r.get('daysFromHidingToDeleting') is not None]
    require(bool(expiration) and all(type(n) is int and n > 0 for n in expiration)
            and min(expiration) == 1, 'Latest-only lifecycle behavior is not confirmed. Do not change the policy.')
    lock = bucket['fileLockConfiguration']
    readable = lock.get('isClientAuthorizedToRead') is True and isinstance(lock.get('value'), dict)
    require(readable or observation is not None,
            'Object Lock is unreadable; null does not establish that it is disabled.')
    value = lock['value'] if readable else observation
    require(type(value.get('isFileLockEnabled')) is bool, 'Object Lock enabled state is missing.')
    require(isinstance(value.get('defaultRetention'), dict)
            and 'mode' in value['defaultRetention'] and 'period' in value['defaultRetention'],
            'Object Lock default retention is incomplete.')
    return {'lifecycle_rules': rules, 'object_lock': value,
            'object_lock_source': 'b2-api' if readable else 'owner-confirmed-dashboard',
            'hidden_version_expiration_days': min(expiration)}


def discover(config, request=api):
    basic = base64.b64encode((config['application_key_id'] + ':' + config['application_key']).encode()).decode()
    auth = request('https://api.backblazeb2.com/b2api/v4/b2_authorize_account', 'Basic ' + basic)
    storage, bucket_id, capabilities = inspect_scope(auth, config)
    result = request(safe_endpoint(storage['apiUrl']) + '/b2api/v4/b2_list_buckets',
                     auth['authorizationToken'], {'accountId': auth['accountId'], 'bucketId': bucket_id})
    buckets = result['buckets']
    require(len(buckets) == 1 and buckets[0]['bucketId'] == bucket_id
            and buckets[0]['bucketName'] == config['bucket_name'], 'Bucket metadata does not match configuration and key scope.')
    policy = inspect_bucket(buckets[0], object_lock_observation(config))
    return {'schema': 1, 'observed_at_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(),
            'preflight': 'PASS', 'disaster_recovery_gate': 'HOLD',
            'bucket_name': buckets[0]['bucketName'], 'bucket_id': bucket_id,
            'api_endpoint': storage['apiUrl'], 'download_endpoint': storage['downloadUrl'],
            's3_endpoint': storage['s3ApiUrl'], 'object_name': OBJECT,
            'capabilities': sorted(capabilities), 'extra_capabilities': sorted(capabilities - REQUIRED),
            'name_prefix': storage['allowed'].get('namePrefix'), **policy,
            'remote_mutations': 0, 'restore_verified': False}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['configure', 'inspect', 'confirm-object-lock-disabled'])
    parser.add_argument('--config', type=Path, default=DEFAULT_CONFIG)
    args = parser.parse_args()
    os.umask(0o077)
    try:
        if args.command == 'configure':
            enroll(args.config)
            print('Private configuration saved. Run inspect to verify scope, endpoint, lifecycle and Object Lock.')
        elif args.command == 'confirm-object-lock-disabled':
            require(sys.stdin.isatty(), 'Dashboard confirmation requires an interactive terminal.')
            config = read_config(args.config)
            answer = input('After inspecting this bucket in Backblaze, type disabled if Object Lock is disabled: ')
            require(answer == 'disabled', 'Object Lock observation was not confirmed.')
            config['object_lock_observation'] = {'bucket_name': config['bucket_name'],
                'source': 'owner-confirmed-dashboard', 'isFileLockEnabled': False,
                'observed_at_utc': datetime.datetime.now(datetime.timezone.utc).isoformat()}
            temporary = args.config.with_name('credentials-' + str(uuid.uuid4()) + '.json')
            write_private(temporary, config)
            os.replace(temporary, args.config)
            print('Recorded dashboard observation for 24 hours. No key permissions or bucket settings changed.')
        else:
            receipt = discover(read_config(args.config))
            stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
            write_private(args.config.parent / f'preflight-{stamp}.json', receipt)
            print('B2 preflight PASS. Private receipt saved beside configuration. Disaster recovery gate remains HOLD.')
        return 0
    except Hold as error:
        print('HOLD: ' + str(error), file=sys.stderr)
    except (OSError, ValueError, KeyError, TypeError):
        print('HOLD: Missing, unsafe or invalid configuration/response; details suppressed.', file=sys.stderr)
    return 2


if __name__ == '__main__':
    sys.exit(main())
