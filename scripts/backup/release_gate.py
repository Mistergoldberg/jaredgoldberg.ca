"""Current release gate, superseding the successful JG-BACKUP-01 backup contract.

Historical implementation is preserved in historical_release_gate.py. Deployment
requires no B2 receipt, credential, Object Lock observation or Cloudflare export.
Adapters must verify immutable artifacts and retain the existing release in place.
"""
import uuid


class ReleaseError(Exception):
    pass


def require(value, message):
    if not value:
        raise ReleaseError(message)


def deploy(adapter, candidate, expected_current):
    candidate_identity = adapter.validate_candidate(candidate)
    require(candidate_identity, 'Missing candidate source/artifact identity.')
    transaction = str(uuid.uuid4())
    with adapter.lock() as lock:
        lock.check()
        require(adapter.identity() == expected_current, 'Unexpected current release identity.')
        predecessor = adapter.verify_predecessor(expected_current)
        require(predecessor == expected_current, 'Predecessor verification failed.')
        require(adapter.validate_candidate(candidate) == candidate_identity, 'Candidate changed under lock.')
        lock.check()
        require(adapter.identity() == expected_current, 'Current release drifted before activation.')
        try:
            adapter.activate(candidate)
            require(adapter.identity() == candidate_identity, 'Activated identity mismatch.')
            adapter.validate_activated(candidate)
            lock.check()
            # Retention is checked after activation; no archive or remote backup is made.
            require(adapter.verify_predecessor(expected_current) == predecessor, 'Retained predecessor changed.')
            result = {'transaction_id': transaction, 'candidate': candidate_identity,
                      'previous': predecessor, 'status': 'PASS', 'backup_required': False}
            adapter.record_success(result)
        except BaseException:
            lock.check()
            adapter.rollback(expected_current)
            adapter.validate_rollback(expected_current)
            require(adapter.identity() == expected_current, 'Rollback identity mismatch.')
            raise
        return result
