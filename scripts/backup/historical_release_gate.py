"""Mandatory release state machine for the future approved production host adapter.

No live activation adapter is provided: the physical public_html migration remains
separately authorized work. Tests exercise this exact gate on isolated storage.
"""
import datetime
import json
from pathlib import Path
import uuid
import snapshot as s


def deploy(adapter, candidate, expected_current):
    adapter.validate_candidate(candidate)
    transaction = str(uuid.uuid4())
    with adapter.lock() as lock:
        lock.check()
        s.check(adapter.identity() == expected_current, 'Unexpected current production identity.')
        receipt = adapter.backup(expected_current, lock, transaction)
        s.check(receipt['gate'] == 'PASS' and receipt['production_identity'] == expected_current
                and receipt['transaction_id'] == transaction, 'Backup receipt not bound to this deployment/predecessor.')
        s.check(receipt['restore']['restoration_extracted'] and receipt['restore']['numeric_ownership_metadata_verified']
                and receipt['restore']['permissions_timestamps_links_verified'] and receipt['independent_workstation_key_used'],
                'Backup restoration gates incomplete.')
        s.check(json.loads(Path(receipt['receipt_path']).read_text()) == receipt, 'Durable backup receipt missing or changed.')
        saved = s.verify(receipt['verified_local_predecessor'], expected_identity=expected_current)
        s.check(saved['manifest_sha256'] == receipt['restore']['manifest_sha256'], 'Local predecessor differs from recovered manifest.')
        s.check(s.digest_file(receipt['verified_local_ciphertext']) == receipt['upload']['sha256'], 'Local ciphertext changed.')
        completed = datetime.datetime.fromisoformat(receipt['completed_at_utc'])
        s.check(0 <= (datetime.datetime.now(datetime.timezone.utc) - completed).total_seconds() <= 3600, 'Stale backup receipt.')
        lock.check()
        s.check(adapter.identity() == expected_current, 'Production drifted before activation.')
        try:
            adapter.activate(candidate)
            adapter.validate_activated(candidate)
            lock.check()
        except BaseException:
            adapter.rollback(expected_current, receipt)
            adapter.validate_rollback(expected_current)
            raise
        # No cleanup or additional backup: predecessor and pre-deployment B2 object survive.
        return receipt
