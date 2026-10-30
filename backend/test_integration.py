"""Run against real PostgreSQL and the official Firebase Auth emulator."""
import copy
import os
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

import httpx
import psycopg
import pytest
from fastapi.testclient import TestClient

from backend.app import CLASSES, META, create_app


@pytest.fixture(scope='module')
def client():
    assert os.environ['FIREBASE_PROJECT_ID'].startswith('demo-')
    assert os.environ['FIREBASE_AUTH_EMULATOR_HOST']
    with TestClient(create_app()) as c:
        yield c


@pytest.fixture()
def account():
    response = httpx.post(
        'http://' + os.environ['FIREBASE_AUTH_EMULATOR_HOST'] + '/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key',
        json={'email': uuid.uuid4().hex + '@example.test', 'password': 'integration-only-123', 'returnSecureToken': True})
    response.raise_for_status()
    data = response.json()
    yield {'Authorization': 'Bearer ' + data['idToken']}, data['localId']
    httpx.post('http://' + os.environ['FIREBASE_AUTH_EMULATOR_HOST'] + '/identitytoolkit.googleapis.com/v1/accounts:delete?key=demo-key', json={'idToken': data['idToken']})


@pytest.fixture()
def payload():
    return {'captured_at': datetime.now(timezone.utc).isoformat(), 'model_sha256': META['model_sha256'],
            'scores': {c: (.8 if i == 0 else .05) for i, c in enumerate(CLASSES)}}


def test_health_uses_real_postgres(client):
    assert client.get('/health').json()['database'] == 'postgresql'
    with psycopg.connect(os.environ['DATABASE_URL']) as conn:
        assert 'PostgreSQL' in conn.execute('select version()').fetchone()[0]


def test_no_auth_or_forged_token_rejected(client, payload):
    assert client.get('/v1/scans').status_code == 401
    assert client.put('/v1/scans/noauth', json=payload).status_code == 401
    assert client.get('/v1/scans', headers={'Authorization': 'Bearer forged'}).status_code == 401


def test_save_idempotency_conflict_and_persistence(client, account, payload):
    headers, uid = account
    scan_id = uuid.uuid4().hex
    path = '/v1/scans/' + scan_id
    assert client.put(path, headers=headers, json=payload).status_code == 200
    assert client.put(path, headers=headers, json=payload).status_code == 200
    changed = copy.deepcopy(payload)
    changed['scores'][CLASSES[0]], changed['scores'][CLASSES[1]] = .05, .8
    assert client.put(path, headers=headers, json=changed).status_code == 409
    items = client.get('/v1/scans', headers=headers).json()['items']
    assert len(items) == 1
    assert items[0]['payload']['class_id'] == CLASSES[0]
    assert items[0]['payload']['uncertain'] is False
    with psycopg.connect(os.environ['DATABASE_URL']) as conn:
        assert conn.execute('select count(*) from agriguard_scans where owner_uid=%s', (uid,)).fetchone()[0] == 1
    # New app/pool proves this is persistent database state, not process memory.
    with TestClient(create_app()) as restarted:
        assert restarted.get('/v1/scans', headers=headers).json()['items'][0]['id'] == scan_id
    client.delete('/v1/scans', headers=headers)


def test_account_isolation_and_owner_from_token(client, account, payload):
    headers, _ = account
    other_response = httpx.post('http://' + os.environ['FIREBASE_AUTH_EMULATOR_HOST'] + '/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key', json={'returnSecureToken': True})
    other = {'Authorization': 'Bearer ' + other_response.json()['idToken']}
    scan_id = uuid.uuid4().hex
    assert client.put('/v1/scans/' + scan_id, headers=headers, json=payload).status_code == 200
    assert client.get('/v1/scans', headers=other).json()['items'] == []
    assert client.delete('/v1/scans/' + scan_id, headers=other).status_code == 204
    assert len(client.get('/v1/scans', headers=headers).json()['items']) == 1
    injected = {**payload, 'owner_uid': 'victim'}
    assert client.put('/v1/scans/injected', headers=other, json=injected).status_code == 422
    client.delete('/v1/scans', headers=headers)


@pytest.mark.parametrize('change', ['wrong_model', 'bad_scores', 'missing_class', 'unknown_field', 'naive_date'])
def test_invalid_results_rejected(client, account, payload, change):
    headers, _ = account
    if change == 'wrong_model': payload['model_sha256'] = '0' * 64
    if change == 'bad_scores': payload['scores'][CLASSES[0]] = 1.5
    if change == 'missing_class': payload['scores'].pop(CLASSES[0])
    if change == 'unknown_field': payload['photo'] = 'not-accepted'
    if change == 'naive_date': payload['captured_at'] = '2026-01-01T12:00:00'
    assert client.put('/v1/scans/invalid', headers=headers, json=payload).status_code == 422
    assert client.get('/v1/scans', headers=headers).json()['items'] == []


def test_pagination_and_deletion(client, account, payload):
    headers, _ = account
    for name in ['a', 'b', 'c']:
        assert client.put('/v1/scans/' + name, headers=headers, json=payload).status_code == 200
    first = client.get('/v1/scans?limit=2', headers=headers).json()
    assert [r['id'] for r in first['items']] == ['a', 'b']
    second = client.get('/v1/scans?limit=2&after=' + first['next_cursor'], headers=headers).json()
    assert [r['id'] for r in second['items']] == ['c']
    assert second['next_cursor'] is None
    client.delete('/v1/scans/b', headers=headers)
    assert len(client.get('/v1/scans', headers=headers).json()['items']) == 2
    client.delete('/v1/scans', headers=headers)
    assert client.get('/v1/scans', headers=headers).json()['items'] == []


def test_emulator_tokens_disabled_for_production(monkeypatch):
    monkeypatch.setenv('APP_ENV', 'production')
    with pytest.raises(RuntimeError, match='Unsigned emulator tokens'):
        create_app()


def test_concurrent_retries_create_one_record(client, account, payload):
    headers, _ = account
    path = '/v1/scans/' + uuid.uuid4().hex
    with ThreadPoolExecutor(max_workers=8) as threads:
        responses = list(threads.map(lambda _: client.put(path, headers=headers, json=payload).status_code, range(12)))
    assert responses == [200] * 12
    assert len(client.get('/v1/scans', headers=headers).json()['items']) == 1
    client.delete('/v1/scans', headers=headers)
