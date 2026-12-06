#!/usr/bin/env python3
"""Complete, metadata-preserving snapshots and source-independent safe restoration."""
import argparse
import datetime
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import platform
import re
import shutil
import stat
import subprocess
import sys
import tarfile
import tempfile
from decimal import Decimal

DOCROOT = '/var/www/jaredgoldberg.ca/public_html'
SOURCES = [DOCROOT, '/etc/nginx/sites-available/jaredgoldberg.ca',
           '/etc/nginx/sites-enabled/jaredgoldberg.ca', '/etc/nginx/nginx.conf',
           '/etc/nginx/conf.d/99-client-max-body-size.conf', '/etc/nginx/conf.d/00-default-deny.conf',
           '/etc/nginx/mime.types', '/etc/letsencrypt/options-ssl-nginx.conf',
           '/etc/letsencrypt/ssl-dhparams.pem']


class Invalid(Exception):
    pass


def check(ok, message):
    if not ok:
        raise Invalid(message)


def encoded(value):
    return (json.dumps(value, sort_keys=True, separators=(',', ':')) + '\n').encode()


def digest_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as source:
        for block in iter(lambda: source.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def space(path, required):
    check(shutil.disk_usage(path).free >= required, 'Insufficient disk space.')


def production_scope_guard():
    check(not Path(DOCROOT).is_symlink(), 'Production root migration requires a reviewed scope update.')
    check({p.name for p in Path('/etc/nginx/conf.d').iterdir()} == {'99-client-max-body-size.conf', '00-default-deny.conf'},
          'Shared Nginx dependency set changed; review snapshot scope.')
    check(not list(Path('/etc/nginx/modules-enabled').iterdir()), 'Nginx module recovery scope requires review.')
    includes = lambda path: set(re.findall(r'include\s+([^;]+);', Path(path).read_text()))
    check(includes('/etc/nginx/sites-available/jaredgoldberg.ca') == {'/etc/letsencrypt/options-ssl-nginx.conf'}, 'Site Nginx include scope changed.')
    check(includes('/etc/nginx/nginx.conf') == {'/etc/nginx/modules-enabled/*.conf', '/etc/nginx/mime.types', '/etc/nginx/conf.d/*.conf', '/etc/nginx/sites-enabled/*'}, 'Global Nginx include scope changed.')
    for path in ['/etc/nginx/conf.d/99-client-max-body-size.conf', '/etc/nginx/conf.d/00-default-deny.conf', '/etc/letsencrypt/options-ssl-nginx.conf']:
        check(not includes(path), 'Unexpected nested Nginx dependency.')


def inventory(sources):
    result = []
    for source in sources:
        root = Path(source)
        check(root.exists() or root.is_symlink(), 'Required snapshot source missing.')
        paths = [root]
        if root.is_dir() and not root.is_symlink():
            paths += sorted(root.rglob('*'))
        for p in paths:
            s = p.lstat()
            kind = 'symlink' if stat.S_ISLNK(s.st_mode) else 'directory' if stat.S_ISDIR(s.st_mode) else 'file' if stat.S_ISREG(s.st_mode) else 'unsupported'
            check(kind != 'unsupported', 'Unsupported special file in snapshot scope.')
            if hasattr(os, 'listxattr'):
                attributes = os.listxattr(p, follow_symlinks=False)
            elif sys.platform == 'darwin':
                probe = subprocess.run(['xattr', '-s', str(p)], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
                check(probe.returncode == 0, 'Unable to inspect extended metadata.')
                attributes = probe.stdout
                acl = subprocess.run(['ls', '-lde', str(p)], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
                check(acl.returncode == 0 and b'+' not in acl.stdout.split()[0], 'Unsupported source ACL.')
            else:
                raise Invalid('Platform cannot inspect source extended metadata.')
            check(not attributes, 'ACL/xattr preservation is required; source contains unsupported extended metadata.')
            check(kind != 'file' or s.st_nlink == 1, 'Hard-linked source requires explicit recovery handling.')
            reviewed_template = p.name == '.env.example' and kind == 'file' and digest_file(p) == 'bf82c9b9fe33dbb62fd44a78514ea5a40d7d341a4b952faf081d71aaa14a4ace'
            check(reviewed_template or not (p.name.startswith('.env') or p.suffix in ('.key', '.agekey') or p.name in ('id_rsa', 'id_ed25519', 'credentials.json')), 'Potential private credential inside source scope; review required.')
            item = {'path': 'rootfs' + str(p), 'source': str(p), 'kind': kind,
                    'uid': s.st_uid, 'gid': s.st_gid, 'mode': stat.S_IMODE(s.st_mode), 'mtime_ns': s.st_mtime_ns}
            if kind == 'file':
                item.update(size=s.st_size, sha256=digest_file(p))
            elif kind == 'symlink':
                item['target'] = os.readlink(p)
            result.append(item)
    result.sort(key=lambda r: r['path'])
    check(len({r['path'] for r in result}) == len(result), 'Overlapping snapshot roots.')
    names = {r['source'] for r in result}
    for r in result:
        if r['kind'] == 'symlink':
            target = os.path.normpath(os.path.join(os.path.dirname(r['source']), r['target']))
            check(target in names, 'Symlink target is outside captured sources.')
    return result


def identity(entries):
    return hashlib.sha256(encoded(entries)).hexdigest()


def info_for(item):
    info = tarfile.TarInfo(item['path'])
    info.uid, info.gid, info.mode = item['uid'], item['gid'], item['mode']
    info.mtime = item['mtime_ns'] // 1000000000
    info.pax_headers = {'mtime': str(Decimal(item['mtime_ns']) / Decimal(1000000000))}
    info.type = {'directory': tarfile.DIRTYPE, 'file': tarfile.REGTYPE, 'symlink': tarfile.SYMTYPE}[item['kind']]
    if item['kind'] == 'file': info.size = item['size']
    if item['kind'] == 'symlink': info.linkname = item['target']
    return info


def capture(sources, metadata, output):
    before = inventory(sources)
    total = sum(r.get('size', 0) for r in before)
    space(Path(output).parent, total * 3 + 16 * 1024 * 1024)
    now = datetime.datetime.now(datetime.timezone.utc)
    extra = {}
    for name, value in metadata.items():
        check(name.replace('-', '').replace('_', '').isalnum(), 'Invalid metadata filename.')
        extra['metadata/' + name + '.json'] = encoded(value)
    extra['recovery/snapshot.py'] = Path(__file__).read_bytes()
    extra['recovery/RESTORE.txt'] = b'Keep this tree private. Run python3 recovery/snapshot.py verify ARCHIVE --destination EMPTY_DIRECTORY. On Linux as root add --apply-ownership. Restore certificates and provider access separately. Never activate without authorization.\n'
    entries = list(before)
    for name, data in extra.items():
        entries.append({'path': name, 'kind': 'file', 'uid': 0, 'gid': 0, 'mode': 0o600,
                        'mtime_ns': int(now.timestamp()) * 1000000000, 'size': len(data),
                        'sha256': hashlib.sha256(data).hexdigest()})
    entries.sort(key=lambda r: r['path'])
    manifest = {'schema': 1, 'captured_at_utc': now.isoformat(), 'production_identity': identity(before),
                'identity_kind': 'complete-source-content-and-metadata-sha256-not-deployed-git-sha',
                'sources': sources, 'entries': entries, 'platform': platform.platform(),
                'excluded_dependencies': ['TLS private keys: reissue via ACME', 'SSH/provider/B2/Cloudflare credentials: independent owner stores', 'age private identity: independent operator store'],
                'metadata_support': {'numeric_ownership': True, 'permissions': True, 'symlinks': True, 'xattrs_acls': 'source must be absent', 'hardlinks': 'source must be absent'}}
    if sources == SOURCES:
        manifest['infrastructure'] = {'os_release': Path('/etc/os-release').read_text(), 'python': sys.version}
        for name, command in {'nginx': ['nginx', '-v'], 'openssl': ['openssl', 'version'], 'certbot': ['certbot', '--version']}.items():
            result = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
            check(result.returncode == 0, 'Infrastructure version inventory failed.')
            manifest['infrastructure'][name] = result.stdout.decode().strip()
    with tarfile.open(output, 'w:gz', format=tarfile.PAX_FORMAT, dereference=False) as archive:
        for entry in entries:
            if entry['kind'] == 'file':
                if entry['path'] in extra:
                    archive.addfile(info_for(entry), io.BytesIO(extra[entry['path']]))
                else:
                    with open(entry['source'], 'rb') as source: archive.addfile(info_for(entry), source)
            else:
                archive.addfile(info_for(entry))
        data = encoded(manifest)
        info = tarfile.TarInfo('MANIFEST.json'); info.size = len(data); info.mode = 0o600
        archive.addfile(info, io.BytesIO(data))
    os.chmod(output, 0o600)
    check(inventory(sources) == before, 'Production changed during capture; discard candidate snapshot.')
    verify(output)
    return manifest


def member_path(name):
    path = PurePosixPath(name)
    check(name and not path.is_absolute() and '..' not in path.parts and str(path) == name.rstrip('/'), 'Unsafe archive path.')
    return path


def verify(archive_path, destination=None, apply_ownership=False, expected_identity=None):
    # Validate the entire archive before creating any restored files. Never use extractall.
    with tarfile.open(archive_path, 'r:gz') as archive:
        members = archive.getmembers()
        names = [m.name for m in members]
        check(len(names) == len(set(names)), 'Duplicate archive member.')
        for name in names: member_path(name)
        check('MANIFEST.json' in names, 'Missing recovery manifest.')
        mi = archive.getmember('MANIFEST.json')
        check(mi.isfile() and mi.size < 32 * 1024 * 1024, 'Invalid recovery manifest.')
        manifest_data = archive.extractfile(mi).read()
        manifest = json.loads(manifest_data)
        check(manifest['schema'] == 1, 'Unknown recovery schema.')
        entries = manifest['entries']
        expected = {r['path']: r for r in entries}
        check(len(expected) == len(entries), 'Duplicate manifest entry.')
        check(set(names) == set(expected) | {'MANIFEST.json'}, 'Archive inventory mismatch.')
        source_entries = [r for r in entries if 'source' in r]
        check(identity(source_entries) == manifest['production_identity'], 'Production identity mismatch.')
        if expected_identity:
            check(manifest['production_identity'] == expected_identity, 'Unexpected predecessor identity.')
        links = {r['path'] for r in entries if r['kind'] == 'symlink'}
        for item in entries:
            name = item['path']; path = member_path(name)
            check(not any(str(parent) in links for parent in path.parents), 'Archive member nested below symlink.')
            info = archive.getmember(name)
            kind = 'file' if info.isfile() else 'directory' if info.isdir() else 'symlink' if info.issym() else 'unsupported'
            check(kind == item['kind'] and kind != 'unsupported', 'Archive entry type mismatch.')
            check((info.uid, info.gid, info.mode) == (item['uid'], item['gid'], item['mode']), 'Ownership or permission metadata mismatch.')
            stamp = int(Decimal(info.pax_headers.get('mtime', str(info.mtime))) * Decimal(1000000000))
            check(stamp == item['mtime_ns'], 'Timestamp metadata mismatch.')
            if kind == 'file':
                check(info.size == item['size'], 'File size mismatch.')
                check(hashlib.sha256(archive.extractfile(info).read()).hexdigest() == item['sha256'], 'File checksum mismatch.')
            elif kind == 'symlink':
                check(info.linkname == item['target'], 'Symlink target mismatch.')
                target = os.path.normpath(os.path.join(os.path.dirname(item['source']), item['target']))
                check('rootfs' + target in expected, 'Uncaptured symlink destination.')
        if destination is not None:
            destination = Path(destination)
            check(not destination.exists(), 'Recovery destination must not exist.')
            check(not apply_ownership or os.geteuid() == 0, 'Applying numeric ownership requires root.')
            space(destination.parent, sum(r.get('size', 0) for r in entries) * 2 + 16 * 1024 * 1024)
            destination.mkdir(mode=0o700)
            for item in sorted(entries, key=lambda r: (r['kind'] == 'symlink', len(PurePosixPath(r['path']).parts), r['path'])):
                path = destination / item['path']
                path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
                if item['kind'] == 'directory': path.mkdir(mode=0o700, exist_ok=True)
                elif item['kind'] == 'file':
                    with open(path, 'xb') as output: shutil.copyfileobj(archive.extractfile(item['path']), output)
                else: path.symlink_to(item['target'])
            (destination / 'MANIFEST.json').write_bytes(manifest_data)
            for item in sorted(entries, key=lambda r: len(PurePosixPath(r['path']).parts), reverse=True):
                path = destination / item['path']
                if apply_ownership: os.chown(path, item['uid'], item['gid'], follow_symlinks=False)
                if item['kind'] != 'symlink': os.chmod(path, item['mode'])
                elif hasattr(os, 'lchmod'): os.lchmod(path, item['mode'])
                os.utime(path, ns=(item['mtime_ns'], item['mtime_ns']), follow_symlinks=False)
                s = path.lstat()
                check(stat.S_IMODE(s.st_mode) == item['mode'], 'Restored mode mismatch.')
                check(s.st_mtime_ns == item['mtime_ns'], 'Restored timestamp mismatch.')
                if apply_ownership: check((s.st_uid, s.st_gid) == (item['uid'], item['gid']), 'Restored ownership mismatch.')
                if item['kind'] == 'file': check(digest_file(path) == item['sha256'], 'Restored checksum mismatch.')
                if item['kind'] == 'symlink': check(os.readlink(path) == item['target'], 'Restored symlink mismatch.')
            actual = {str(p.relative_to(destination)) for p in destination.rglob('*') if not p.is_dir() or p.is_symlink()}
            wanted = {r['path'] for r in entries if r['kind'] != 'directory'} | {'MANIFEST.json'}
            check(actual == wanted, 'Restored inventory mismatch.')
        return {'production_identity': manifest['production_identity'], 'manifest_sha256': hashlib.sha256(manifest_data).hexdigest(),
                'entries': len(entries), 'files': sum(r['kind'] == 'file' for r in entries),
                'numeric_ownership_metadata_verified': True, 'numeric_ownership_applied': apply_ownership,
                'permissions_timestamps_links_verified': True, 'restoration_extracted': destination is not None}


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['capture', 'identity', 'verify'])
    parser.add_argument('archive', nargs='?')
    parser.add_argument('--destination')
    parser.add_argument('--apply-ownership', action='store_true')
    args = parser.parse_args()
    try:
        if args.command == 'identity':
            production_scope_guard()
            entries = inventory(SOURCES)
            print(json.dumps({'identity': identity(entries), 'bytes': sum(r.get('size', 0) for r in entries)}))
        elif args.command == 'capture':
            production_scope_guard()
            metadata = json.load(sys.stdin)
            with tempfile.TemporaryDirectory(prefix='jg-backup-') as temp:
                path = Path(temp) / 'snapshot.tar.gz'
                capture(SOURCES, metadata, path)
                with open(path, 'rb') as source: shutil.copyfileobj(source, sys.stdout.buffer)
        else:
            print(json.dumps(verify(args.archive, args.destination, args.apply_ownership), sort_keys=True))
        return 0
    except Invalid as error:
        print('SNAPSHOT_HOLD: ' + str(error), file=sys.stderr)
        return 2
    except (OSError, ValueError, KeyError, EOFError, tarfile.TarError):
        print('Snapshot operation failed; source/private manifest details suppressed.', file=sys.stderr)
        return 2


if __name__ == '__main__': sys.exit(main())
