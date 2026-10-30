import 'dart:convert';
import 'dart:math' as math;

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:agriguard_mobile/classifier.dart';

import 'runtime_validation_data.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  testWidgets('Full held-out JPEG validation on Android runtime', (
    tester,
  ) async {
    final classifier = LeafClassifier();
    await classifier.load();
    final confusion = List.generate(
      validationClasses.length,
      (_) => List<int>.filled(validationClasses.length, 0),
    );
    var correct = 0, agreed = 0, certain = 0, correctCertain = 0;
    var absoluteDelta = 0.0, maxDelta = 0.0, modelMs = 0.0, totalMs = 0.0;
    for (var i = 0; i < validationSamples.length; i++) {
      final sample = validationSamples[i];
      final timer = Stopwatch()..start();
      final result = await classifier.classify(
        base64Decode(sample['image'] as String),
      );
      timer.stop();
      totalMs += timer.elapsedMicroseconds / 1000;
      modelMs += result.milliseconds;
      final predicted = validationClasses.indexOf(result.top['id'] as String);
      final actual = sample['actual'] as int;
      confusion[actual][predicted]++;
      if (predicted == actual) correct++;
      if (predicted == sample['reference']) agreed++;
      if (!result.uncertain) {
        certain++;
        if (predicted == actual) correctCertain++;
      }
      final reference = (sample['scores'] as List).cast<num>();
      for (var j = 0; j < validationClasses.length; j++) {
        final score =
            result.ranked.firstWhere(
                  (r) => r['id'] == validationClasses[j],
                )['score']
                as double;
        final delta = (score - reference[j]).abs();
        absoluteDelta += delta;
        maxDelta = math.max(maxDelta, delta);
      }
      if ((i + 1) % 25 == 0) {
        debugPrint('Android evaluated ${i + 1}/${validationSamples.length}');
      }
    }
    final n = validationSamples.length;
    final accuracy = correct / n, agreement = agreed / n;
    final summary = {
      'runtime': classifier.runtimeVersion,
      'backend': 'Native LiteRT CPU',
      'samples': n,
      'correct': correct,
      'accuracy': accuracy,
      'reference_runtime': referenceRuntime,
      'reference_accuracy': referenceAccuracy,
      'class_agreement': agreement,
      'mean_absolute_score_delta':
          absoluteDelta / (n * validationClasses.length),
      'max_absolute_score_delta': maxDelta,
      'certain_count': certain,
      'correct_certain_count': correctCertain,
      'mean_model_call_ms': modelMs / n,
      'mean_photo_to_result_ms': totalMs / n,
      'classes': validationClasses,
      'confusion_matrix': confusion,
    };
    debugPrint('AGRI_RUNTIME_EVAL ${jsonEncode(summary)}');
    await classifier.close();
    // Predetermined deployment gates; score bit-identity is not required across
    // runtime versions. Scores remain uncalibrated and are reported separately.
    expect(accuracy, greaterThanOrEqualTo(referenceAccuracy - .05));
    expect(agreement, greaterThanOrEqualTo(.95));
  }, timeout: const Timeout(Duration(minutes: 5)));
}
