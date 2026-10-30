import 'dart:convert';

import 'package:agriguard_mobile/cloud.dart';
import 'package:flutter/services.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  if (CloudBackup.defaultApi.isEmpty || CloudBackup.emulator.isEmpty) return;
  testWidgets('Firebase sign-in and real PostgreSQL backup from Android', (
    tester,
  ) async {
    await tester.runAsync(() async {
      final client = CloudBackup(
        apiUrl: CloudBackup.defaultApi,
        apiKey: CloudBackup.defaultKey,
      );
      final meta = jsonDecode(
        await rootBundle.loadString('assets/model_metadata.json'),
      );
      final labels = (meta['labels'] as List)
          .map((c) => c['id'] as String)
          .toList();
      final id = DateTime.now().microsecondsSinceEpoch.toString();
      final email = 'android-$id@example.test';
      const password = 'android-integration-123';
      await client.signIn(email, password, create: true);
      expect(client.signedIn, isTrue);
      final uid = client.uid;
      final result = <String, dynamic>{
        'captured_at': DateTime.now().toUtc().toIso8601String(),
        'model_sha256': meta['model_sha256'],
        'scores': {
          for (var i = 0; i < labels.length; i++) labels[i]: i == 0 ? .8 : .05,
        },
      };
      await client.save(id, result);
      await client.save(id, result); // Retry must not create another row.
      var records = await client.list();
      expect((records['items'] as List).length, 1);
      expect(records['items'][0]['id'], id);
      client.signOut();
      await client.signIn(email, password);
      expect(client.uid, uid);
      records = await client.list();
      expect((records['items'] as List).length, 1);
      await client.deleteAll();
      expect((await client.list())['items'], isEmpty);
      client.signOut();
      expect(client.signedIn, isFalse);
      debugPrint(
        'AGRI_BACKUP_E2E passed: Android -> Firebase Auth emulator -> FastAPI -> PostgreSQL; sign-up/sign-in, retry, persistence, deletion',
      );
    });
  });
}
