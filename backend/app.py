"""Authenticated metadata backup; inference and photographs stay on the device."""
import json
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Annotated
from uuid import uuid4

import firebase_admin
from firebase_admin import auth
from fastapi import Depends, FastAPI, HTTPException, Query, Response, Path as ApiPath
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from psycopg_pool import ConnectionPool
from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator

ROOT = Path(__file__).resolve().parent.parent
META = json.loads((ROOT / 'mobile/assets/model_metadata.json').read_text())
CLASSES = [c['id'] for c in META['labels']]
security = HTTPBearer(auto_error=False)


class Scan(BaseModel):
    model_config = ConfigDict(extra='forbid', allow_inf_nan=False)
    captured_at: AwareDatetime
    model_sha256: str = Field(pattern=r'^[a-f0-9]{64}$')
    scores: dict[str, float] = Field(min_length=5, max_length=5)

    @model_validator(mode='after')
    def valid_prediction(self):
        if self.model_sha256 != META['model_sha256']:
            raise ValueError('Unsupported model version')
        if set(self.scores) != set(CLASSES):
            raise ValueError('Exactly the five supported class scores are required')
        if any(not 0 <= s <= 1 for s in self.scores.values()):
            raise ValueError('Scores must be finite values between zero and one')
        if abs(sum(self.scores.values()) - 1) > .03:
            raise ValueError('Scores must sum to approximately one')
        if self.captured_at > datetime.now(timezone.utc) + timedelta(days=1):
            raise ValueError('Capture time is in the future')
        return self

    def payload(self):
        body = self.model_dump(mode='json')
        body['captured_at'] = self.captured_at.astimezone(timezone.utc).isoformat()
        ranked = sorted(self.scores, key=lambda k: (-self.scores[k], CLASSES.index(k)))
        body['class_id'] = ranked[0]
        body['uncertain'] = self.scores[ranked[0]] < .70 or self.scores[ranked[0]] - self.scores[ranked[1]] < .15
        return body


def create_app():
    project = os.environ.get('FIREBASE_PROJECT_ID', '')
    emulator = os.environ.get('FIREBASE_AUTH_EMULATOR_HOST')
    if not project:
        raise RuntimeError('FIREBASE_PROJECT_ID is required')
    if emulator and not (os.environ.get('APP_ENV') == 'development' and project.startswith('demo-')):
        raise RuntimeError('Unsigned emulator tokens require APP_ENV=development and a demo- project')
    firebase = firebase_admin.initialize_app(options={'projectId': project}, name='agriguard-' + uuid4().hex)
    pool = ConnectionPool(os.environ['DATABASE_URL'], min_size=1, max_size=5,
                          kwargs={'row_factory': dict_row}, open=False, timeout=5)

    @asynccontextmanager
    async def lifespan(app):
        pool.open(wait=True)
        try:
            with pool.connection() as conn:
                # Versioned, idempotent bootstrap for this additive prototype schema.
                conn.execute((Path(__file__).parent / 'migrations/001_scans.sql').read_text())
            yield
        finally:
            pool.close()
            firebase_admin.delete_app(firebase)

    app = FastAPI(title='AgriGuard result backup', version='1.1.0', lifespan=lifespan)

    def user(credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(security)]):
        if not credentials or credentials.scheme.lower() != 'bearer' or len(credentials.credentials) > 10000:
            raise HTTPException(401, 'Sign in to back up results', headers={'WWW-Authenticate': 'Bearer'})
        try:
            decoded = auth.verify_id_token(credentials.credentials, app=firebase, check_revoked=not bool(emulator))
            uid = decoded['uid']
            if not isinstance(uid, str) or not 1 <= len(uid) <= 128:
                raise ValueError('Invalid UID')
            return uid
        except Exception:
            raise HTTPException(401, 'Session expired or invalid', headers={'WWW-Authenticate': 'Bearer'}) from None

    @app.get('/health')
    def health():
        with pool.connection() as conn:
            conn.execute('SELECT 1').fetchone()
        return {'status': 'ok', 'database': 'postgresql', 'auth': 'firebase',
                'environment': 'emulator' if emulator else 'production', 'model_sha256': META['model_sha256']}

    @app.put('/v1/scans/{scan_id}')
    def save(scan_id: Annotated[str, ApiPath(pattern=r'^[A-Za-z0-9_-]{1,80}$')],
             scan: Scan, uid: Annotated[str, Depends(user)]):
        payload = scan.payload()
        with pool.connection() as conn:
            row = conn.execute('''INSERT INTO agriguard_scans (owner_uid, id, payload)
                VALUES (%s, %s, %s) ON CONFLICT (owner_uid, id)
                DO UPDATE SET id=EXCLUDED.id RETURNING payload''', (uid, scan_id, Jsonb(payload))).fetchone()
            # Atomic row lock avoids a gap between duplicate detection and reading.
            # Existing payload/saved_at are immutable, including on retries.
            if row['payload'] != payload:
                raise HTTPException(409, 'This scan ID already has a different result')
        return {'id': scan_id, 'saved': True}

    @app.get('/v1/scans')
    def list_scans(uid: Annotated[str, Depends(user)],
                   limit: Annotated[int, Query(ge=1, le=100)] = 50,
                   after: Annotated[str, Query(max_length=80, pattern=r'^[A-Za-z0-9_-]*$')] = ''):
        with pool.connection() as conn:
            rows = conn.execute('''SELECT id, payload, saved_at FROM agriguard_scans
                WHERE owner_uid=%s AND id>%s ORDER BY id LIMIT %s''', (uid, after, limit + 1)).fetchall()
        return {'items': rows[:limit], 'next_cursor': rows[limit - 1]['id'] if len(rows) > limit else None}

    @app.delete('/v1/scans', status_code=204)
    def delete_all(uid: Annotated[str, Depends(user)]):
        with pool.connection() as conn:
            conn.execute('DELETE FROM agriguard_scans WHERE owner_uid=%s', (uid,))
        return Response(status_code=204)

    @app.delete('/v1/scans/{scan_id}', status_code=204)
    def delete_one(scan_id: Annotated[str, ApiPath(pattern=r'^[A-Za-z0-9_-]{1,80}$')],
                   uid: Annotated[str, Depends(user)]):
        with pool.connection() as conn:
            conn.execute('DELETE FROM agriguard_scans WHERE owner_uid=%s AND id=%s', (uid, scan_id))
        return Response(status_code=204)

    return app
