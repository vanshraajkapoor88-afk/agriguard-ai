# AgriGuard offline mobile pipeline

This is a new, independent pipeline alongside the original Flask/PyTorch demo.
It does not use the original synthetic dataset, confidence forcing, heuristic
fallback, gallery labels, or original PyTorch checkpoints.

## Implemented scope

- Five tomato classes: early blight, healthy, late blight, spider mite damage,
  and yellow leaf curl disease.
- ImageNet-initialised MobileNetV1 (width multiplier 0.25, 128x128 RGB).
- Transfer learning and fine-tuning, followed by actual quantization-aware
  training using TensorFlow Model Optimization fake-quantization wrappers.
- Float baseline and full-integer INT8 `.tflite` exports.
- Flutter Android inference through `tflite_flutter`, on a background isolate.
- Native LiteRT CPU execution, with complete held-out Android validation.
- Offline camera/gallery flow, honest scores, an uncertain outcome, and local
  scan history limited to 50 records. Verification examples are not journal scans.
- Model SHA-256 and label/shape checks at app startup.

The original 24-class weights are deliberately not converted: they were trained
with a different label order and synthetic data and cannot be repaired merely
by changing the file format.

## Environment

Use Python 3.12 in an isolated environment. Install `edge/requirements.txt`.
On Windows, use WSL2 for CUDA training. A modern Blackwell-compatible NVIDIA
driver and TensorFlow/CUDA build are required for RTX 5060 execution.

```sh
python -m venv .venv-edge
. .venv-edge/bin/activate
pip install -r edge/requirements.txt
python edge/prepare_data.py
AGRIGUARD_VENV="$PWD/.venv-edge" bash edge/run_training.sh
```

For a deliberate CPU run, invoke `train_export.py` directly without
`--require-gpu`. The script reports
the actual GPU detected. It does not silently treat CPU as a GPU.

The defaults fetch a small real-photo subset of PlantVillage: 100 training,
30 validation and 30 test photographs per class (800 total). The dataset
commit and each image URL/hash are recorded in `edge/data/manifest.json`.
Only unambiguous, mapped leaf groups are accepted. One photo per group is
sampled. Cross-split group collisions or identical decoded pixels are rejected.

The subset is for a reproducible prototype, not production validation. Many
PlantVillage photographs have controlled backgrounds. A separate, expert-labelled
field dataset is needed before describing the model as suitable for farm use.

To restore the exact distributed subset instead of sampling again, use
`python edge/prepare_data.py --manifest edge/artifacts/dataset_manifest.json`.

## Training and evaluation

Default stages: 6 head-training epochs, 4 fine-tuning epochs, 8 QAT epochs.
QAT enables training across the backbone; BatchNorm's pretrained statistics stay
in inference mode while the enclosing quantization wrappers update their ranges.
Validation accuracy selects checkpoints. The held-out test set is evaluated only
after the final float and QAT models are selected. No augmentation is applied to
validation or test data. Class names are persisted in exactly the training order.

`edge/artifacts/metrics.json` contains executed test metrics, per-class precision,
recall, F1, confusion matrices, file sizes, hashes and host-CPU timing. Host timing
is explicitly not phone timing. QAT wrapper counts and zero floating tensors in
the integer artifact are checked. The model file size alone is not peak runtime
memory and does not establish microcontroller compatibility.

## Build the mobile application

Copy these files from `edge/artifacts/` to `mobile/assets/`:

- `agriguard_int8.tflite`
- `model_metadata.json`
- `verification_leaf.png`
- `verification.json`

```sh
cd mobile
flutter pub get
flutter analyze
flutter test
flutter test integration_test/all_test.dart -d DEVICE_ID
flutter build apk --release --target-platform android-arm64
```

Android 8/API 26 or newer is required by the selected TFLite Flutter plugin.
The project was built with Flutter 3.47.9 and Dart 3.13.7.
The Flutter template requests NDK 28.2.13676358. Install it through the Android
SDK manager. If that manager is unavailable, the build accepts `AGRIGUARD_NDK`
pointing to an extracted official NDK r28c. Plugin modules can also require the
same version under the SDK's `ndk/28.2.13676358` directory.
The Gradle project uses a local debug signing identity for demonstration builds;
configure a proper signing key before any store distribution.

The integration tests execute the bundled integer model on Android, compare the
complete input-tensor hash and predicted class with a Python golden result,
and check deterministic, normalized scores and invalid-image recovery. Raw
scores vary between runtime versions and are not required to be bit-identical.
The full test evaluates all 150 held-out JPEGs on Android, requiring accuracy
within five percentage points of the reference and at least 95% class agreement.
It records the actual score differences and confusion matrix. The PNG fixture
avoids JPEG decoder differences for the exact preprocessing check. An emulator
run is compatibility evidence, not a measurement on a farmer's physical phone.

Test-only public JPEG vectors are in `integration_test/runtime_validation_data.dart`;
they are not imported by `lib/main.dart` or included in the production APK.
Regenerate them after restoring the dataset with
`python edge/make_runtime_validation.py`. The single `all_test.dart` entrypoint
runs both groups without replacing the installed application between tests.

## Preprocessing and score contract

EXIF orientation -> RGB -> 128x128 half-pixel bilinear resize (edge clamped,
round-half-up to byte) -> float32 `rgb/127.5 - 1` -> float32 input scale/zero-point
arithmetic -> round ties to even -> INT8.
The same explicit resize and quantization are implemented in Python and Dart.
The Android test compares the complete input-tensor SHA-256 before comparing
output scores. Outputs are
dequantized with the output tensor scale/zero-point. No fabricated confidence,
random prediction, filename classification, or ground-truth hint is used.

The app returns an uncertain outcome for top score below 0.70 or top-two margin
below 0.15. These are unvalidated prototype rules, not a validated rejection model.
High scores can still occur for other crops, nutrient stress or unknown conditions.
Scores are uncalibrated and are never presented as proven diagnostic accuracy.

## Assignment boundaries

This pipeline implements Flutter, TensorFlow Lite, MobileNet and QAT. The new
backend/ implements FastAPI/PostgreSQL result backup with Firebase Authentication;
the Flutter Backup tab connects to it without making scanning depend on a server.
See backend/README.md for local emulator tests and live project configuration.
No live Firebase project or publicly hosted API has been provisioned.
Training runs on the computer; inference runs on the phone. No microcontroller
support is claimed. Optional cloud services must not become required for scanning.

## Sources and attribution

- PlantVillage: https://github.com/spMohanty/PlantVillage-Dataset
- Mohanty, Hughes & Salathe (2016), *Using Deep Learning for Image-Based Plant
  Disease Detection*, https://doi.org/10.3389/fpls.2016.01419
- The upstream dataset card declares CC BY-SA 3.0:
  https://github.com/spMohanty/PlantVillage-Dataset/blob/master/README_HF.md
  The bundled verification photo is converted to PNG; its exact original URL and
  identity are recorded with the verification fixture and dataset manifest.
  https://creativecommons.org/licenses/by-sa/3.0/
- TensorFlow QAT: https://www.tensorflow.org/model_optimization/guide/quantization/training
- TensorFlow-managed Flutter runtime: https://pub.dev/packages/tflite_flutter
- MobileNet: https://arxiv.org/abs/1704.04861

The participant guide restricts AI use in the competition. This implementation
was prepared with AI assistance; do not describe it as independent team research
or independently created innovation. Follow the organisers' event policy.
