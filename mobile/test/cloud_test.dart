import 'package:agriguard_mobile/cloud.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('backup rejects unsafe server addresses and empty configuration', () {
    for (final address in [
      'http://example.com',
      'file:///tmp/api',
      'https://user:password@example.com',
      'https://example.com?token=secret',
      '',
    ]) {
      expect(
        () => CloudBackup(apiUrl: address, apiKey: 'public-key'),
        throwsA(isA<CloudError>()),
      );
    }
    expect(
      () => CloudBackup(apiUrl: 'https://example.com', apiKey: ''),
      throwsA(isA<CloudError>()),
    );
    final client = CloudBackup(
      apiUrl: 'https://example.com',
      apiKey: 'public-key',
    );
    expect(client.signedIn, isFalse);
    expect(client.list(), throwsA(isA<CloudError>()));
  });
}
