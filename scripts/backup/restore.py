#!/usr/bin/env python3
"""Download and restore a recorded backup without any access to the production host."""
import argparse
import json
import os
from pathlib import Path
import sys
import backup as b
import preflight as p
import snapshot as s


def restore(receipt, destination, transport, age, identity, apply_ownership=False):
    s.check(receipt['gate'] == 'PASS' and receipt['upload']['object_name'] == p.OBJECT, 'Invalid successful-backup receipt.')
    destination = p.check_location(destination)
    s.check(not destination.exists(), 'Recovery directory must not exist.')
    s.space(destination.parent, receipt['upload']['size'] * 12 + 64 * 1024 * 1024)
    p.check_private(identity)
    destination.mkdir(mode=0o700)
    ciphertext = destination / p.OBJECT
    transport.download(receipt['upload'], ciphertext)
    s.check(ciphertext.stat().st_size == receipt['upload']['size']
            and s.digest_file(ciphertext) == receipt['upload']['sha256'], 'Ciphertext differs from trusted receipt.')
    archive = destination / 'restored.tar.gz'
    b.run([str(age), '-d', '-i', str(identity), '-o', str(archive), str(ciphertext)], stdout=b.subprocess.DEVNULL)
    result = s.verify(archive, destination / 'extracted', apply_ownership, receipt['production_identity'])
    s.check(result['manifest_sha256'] == receipt['restore']['manifest_sha256'], 'Recovered manifest differs from trusted receipt.')
    b.durable_json(destination / 'restore-receipt.json', {'gate': 'PASS', 'source_host_accessed': False, **result})
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--receipt', required=True, type=Path)
    parser.add_argument('--destination', required=True, type=Path)
    parser.add_argument('--apply-ownership', action='store_true')
    args = parser.parse_args(); os.umask(0o077)
    try:
        p.check_private(args.receipt)
        receipt = json.loads(args.receipt.read_text())
        private = p.DEFAULT_CONFIG.parent
        result = restore(receipt, args.destination, b.B2(p.read_config(p.DEFAULT_CONFIG), for_restore=True),
                         private / 'tools/age', private / 'recovery.agekey', args.apply_ownership)
        print(json.dumps({'gate': 'PASS', 'source_host_accessed': False, **result}))
        return 0
    except (s.Invalid, p.Hold, OSError, ValueError, KeyError, TypeError, EOFError, b.tarfile.TarError, b.subprocess.SubprocessError):
        print('HOLD: Independent restoration failed; private artifacts retained. No activation performed.', file=sys.stderr)
        return 2


if __name__ == '__main__': sys.exit(main())
