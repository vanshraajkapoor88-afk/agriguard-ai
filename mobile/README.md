# AgriGuard Android

Flutter app with offline INT8 MobileNet tomato-leaf screening and a local journal.
Optional result backup uses Firebase Authentication's REST API, a FastAPI backend,
and PostgreSQL. Photos remain on the device. No login is required to scan.

See [the model/build guide](../edge/README.md) and
[the authentication/backend guide](../backend/README.md) for setup, executed tests,
scope and limitations. Live Firebase and HTTPS server configuration are not bundled.

From this directory, run `flutter pub get`, `flutter analyze`, `flutter test`, then
`flutter build apk --release --target-platform android-arm64`. Android 8 or newer
is required. The current release uses a local debug signing identity for demonstration.
