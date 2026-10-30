import 'dart:convert';
import 'dart:typed_data' show Int8List;

import 'package:crypto/crypto.dart';

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:agriguard_mobile/classifier.dart';
import 'package:agriguard_mobile/main.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  testWidgets(
    'Android INT8 inference agrees with Python exported-model fixture',
    (tester) async {
      await tester.runAsync(() async {
        final classifier = LeafClassifier();
        await classifier.load();
        debugPrint(
          'AgriGuard runtime: ${classifier.runtimeVersion}; Native LiteRT CPU',
        );
        final asset = await rootBundle.load('assets/verification_leaf.png');
        final expected = jsonDecode(
          await rootBundle.loadString('assets/verification.json'),
        );
        final tensor = await classifier.preprocess(asset.buffer.asUint8List());
        final flat = Int8List.fromList([
          for (final batch in tensor)
            for (final row in batch)
              for (final pixel in row) ...pixel,
        ]);
        expect(
          sha256.convert(flat.buffer.asUint8List()).toString(),
          expected['quantized_input_sha256'],
          reason: 'Exact Python/Dart preprocessing parity',
        );
        debugPrint('Input tensor checksum verified');
        final actual = await classifier.classify(asset.buffer.asUint8List());
        expect(actual.top['id'], expected['predicted_label']);
        final labels = classifier.labels;
        var sum = 0.0;
        for (var i = 0; i < labels.length; i++) {
          final score =
              actual.ranked.firstWhere(
                    (r) => r['id'] == labels[i]['id'],
                  )['score']
                  as double;
          expect(score.isFinite, isTrue);
          expect(score, inInclusiveRange(0.0, 1.0));
          sum += score;
        }
        expect(sum, closeTo(1.0, 1 / 32));
        // Repeat to detect accidental nondeterminism or state carried across calls.
        await expectLater(
          classifier.classify(Uint8List.fromList([0, 1, 2])),
          throwsFormatException,
        );
        debugPrint('Invalid image rejected');
        final repeat = await classifier.classify(asset.buffer.asUint8List());
        expect(repeat.top['id'], actual.top['id']);
        expect(repeat.top['score'], actual.top['score']);
        debugPrint('Repeat inference verified');
        await classifier.close();
        debugPrint('Classifier closed');
      });
    },
  );
  testWidgets('offline photo-to-result flow and journal navigation', (
    tester,
  ) async {
    await tester.pumpWidget(const AgriGuardApp());
    for (var i = 0; i < 100 && find.text('ON DEVICE').evaluate().isEmpty; i++) {
      await tester.runAsync(
        () => Future<void>.delayed(const Duration(milliseconds: 100)),
      );
      await tester.pump();
    }
    expect(find.text('ON DEVICE'), findsOneWidget);
    final example = find.text('Try a labelled verification photo');
    await tester.ensureVisible(example);
    await tester.tap(example);
    await tester.pumpAndSettle();
    final analyse = find.text('Analyse leaf offline');
    await tester.ensureVisible(analyse);
    await tester.tap(analyse);
    for (var i = 0; i < 200; i++) {
      await tester.runAsync(
        () => Future<void>.delayed(const Duration(milliseconds: 100)),
      );
      await tester.pump();
      if (find.text('Analysing locallyâ€¦').evaluate().isEmpty) break;
    }
    await tester.scrollUntilVisible(
      find.text('MODEL SCORES Â· UNCALIBRATED'),
      160,
      scrollable: find.byType(Scrollable).first,
      maxScrolls: 15,
    );
    expect(find.text('MODEL SCORES Â· UNCALIBRATED'), findsOneWidget);
    expect(find.text('Could not complete'), findsNothing);
    expect(tester.takeException(), isNull);
    await tester.tap(find.text('Field journal').last);
    await tester.pumpAndSettle();
    expect(find.text('Your first observation starts here'), findsOneWidget);
    // The verification fixture must not create a real scan record.
    expect(find.text('Clear local history'), findsNothing);
    await tester.tap(find.text('Backup').last);
    await tester.pumpAndSettle();
    expect(find.text('Account & backup'), findsOneWidget);
    expect(find.text('Sign in'), findsOneWidget);
  });
}
