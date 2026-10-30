# Result backup: FastAPI + PostgreSQL + Firebase Authentication

The mobile classifier still runs locally without login or a connection. The optional
Backup tab signs into Firebase Authentication with its documented REST API and sends
scan metadata to FastAPI. The API verifies Firebase ID tokens using the Admin SDK,
derives the owner from the verified token and stores records in PostgreSQL JSONB.
Images, passwords and session tokens are never stored in PostgreSQL. The phone keeps
session/refresh tokens in memory only; users sign in again after closing the app.
The Firebase web API key is public project configuration, not an Admin credential.

## Use the Android app

Install the production ARM64 APK. Local scanning works immediately. For live backup,
open Backup -> Connection settings and enter your HTTPS API URL and Firebase web API
key, then sign in or create an account. Tap Back up local results to upload records.
There is no automatic upload. The app fetches account results with Load account backups;
these are metadata, not restored photographs. Delete account backups erases only remote
results. Clear local history erases only local results/photos. Older pre-backup journal
records lack full scores and are explicitly skipped; newly scanned results include them.
Failed uploads can be retried: the same account/scan ID and payload create only one row.
An ID with different data returns HTTP 409. Partial successes are saved individually.

## Run locally without a cloud account

Install Python 3.12+, PostgreSQL 18, Node 24 and Firebase CLI 15.34.2. From repo root:

```sh
python -m venv .venv-backend
# Activate it (Windows: .venv-backend/Scripts/Activate.ps1)
pip install -r backend/requirements-lock.txt
firebase emulators:start --only auth --project demo-agriguard
```

In another terminal, configure the API. Use a local database you own. In PowerShell:

```powershell
$env:APP_ENV = 'development'
$env:FIREBASE_PROJECT_ID = 'demo-agriguard'
$env:FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'
$env:DATABASE_URL = 'postgresql://USER:PASSWORD@127.0.0.1:5432/agriguard'
python -m uvicorn backend.app:create_app --factory --host 127.0.0.1 --port 8080
```

The additive schema migration runs transactionally at startup; its version is recorded.
Use one API worker for the initial migration. Interactive API docs: localhost:8080/docs.
The Auth emulator accepts test credentials only; do not use real passwords there.
The API refuses emulator mode unless APP_ENV=development and project ID starts demo-.

For the Android emulator, run:

```sh
cd mobile
flutter run -d emulator-5554 --dart-define=AGRIGUARD_API_URL=http://10.0.2.2:8080 --dart-define=FIREBASE_API_KEY=demo-key --dart-define=FIREBASE_AUTH_EMULATOR=10.0.2.2:9099
```

Local HTTP and the Auth emulator are allowed only in debug builds. The installable
release APK requires HTTPS and does not accept an Auth emulator. The Android emulator
maps 10.0.2.2 to the host; a physical phone cannot use this address.

Optional Docker alternative: `docker compose -f compose.local.yaml up --build`.
That configuration binds demo ports to host loopback, keeps PostgreSQL in a named
volume, and uses the official Firebase emulator. This machine had no Docker runtime,
so validation used native PostgreSQL plus the official emulator directly, not Compose.
Emulator accounts are ephemeral when the emulator stops; PostgreSQL data persists.

## Live project configuration

Use a Firebase project you control, enable Email/Password in Authentication, and copy
its web API key for the app. Run the API behind HTTPS with FIREBASE_PROJECT_ID set to
that project. Remove FIREBASE_AUTH_EMULATOR_HOST entirely and set APP_ENV=production.
Provide Application Default Credentials or GOOGLE_APPLICATION_CREDENTIALS pointing to
an Admin service-account file stored outside this repository. Never bundle that file
in the APK. Production checks include token revocation/disabled-account status.
Use a dedicated restricted PostgreSQL role, TLS for remote database connections,
appropriate access controls, backups and deployment request/rate limits.
No live Firebase project, service-account key or public API was provisioned here.

## API and tests

- GET /health: database readiness and model hash; no user data.
- PUT /v1/scans/{id}: immutable, idempotent result backup for the authenticated user.
- GET /v1/scans?limit=50&after=...: keyset pagination for that user only.
- DELETE /v1/scans/{id}, DELETE /v1/scans: delete own records.

Body fields: captured_at (timezone-aware), model_sha256 (exact bundled model), scores
(five supported classes, finite 0..1, approximate sum 1). The server recomputes top
class and uncertainty. These are client-reported model results, not server-certified
diagnoses or proof that inference was performed. No photographs or arbitrary owner ID
are accepted. No pesticide selection or dosage is provided.

With the test database/emulator environment set, run from repo root:

```sh
python -m pytest backend/test_integration.py -q
cd mobile
flutter test
flutter test integration_test/all_test.dart -d emulator-5554 --dart-define=AGRIGUARD_API_URL=http://10.0.2.2:8080 --dart-define=FIREBASE_API_KEY=demo-key --dart-define=FIREBASE_AUTH_EMULATOR=10.0.2.2:9099
```

Backend tests exercise real PostgreSQL, real Firebase emulator tokens, account isolation,
database persistence across API instances, idempotency/conflict handling, invalid data,
pagination and deletion. The Android test exercises sign-up, sign-in, backup, retry,
account reload and deletion through the same API. ML evaluation remains in edge/README.md.

Primary references:
- https://firebase.google.com/docs/reference/rest/auth
- https://firebase.google.com/docs/emulator-suite/connect_auth
- https://firebase.google.com/docs/auth/admin/verify-id-tokens
- https://www.postgresql.org/docs/18/sql-insert.html
- https://fastapi.tiangolo.com/deployment/docker/
