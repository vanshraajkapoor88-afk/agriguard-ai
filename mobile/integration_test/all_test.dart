import 'model_checks.dart' as model;
import 'runtime_validation_checks.dart' as validation;
import 'backup_checks.dart' as backup;

// One device application/entrypoint for all checks. Separate integration test
// entrypoints can replace each other's APK while a native call is still active.
void main() {
  model.main();
  validation.main();
  backup.main();
}
