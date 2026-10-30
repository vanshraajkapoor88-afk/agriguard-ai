import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';

/// Firebase's documented Auth REST API. Session credentials stay in memory.
/// Neither passwords, ID tokens nor refresh tokens are written to local storage.
class CloudBackup {
  static const defaultApi = String.fromEnvironment('AGRIGUARD_API_URL');
  static const defaultKey = String.fromEnvironment('FIREBASE_API_KEY');
  static const emulator = String.fromEnvironment('FIREBASE_AUTH_EMULATOR');
  final String apiUrl, apiKey;
  String? _idToken, _refreshToken, uid, email;
  DateTime _expires = DateTime.fromMillisecondsSinceEpoch(0);
  CloudBackup({required this.apiUrl, required this.apiKey}) {
    final uri = Uri.tryParse(apiUrl);
    if (uri == null ||
        uri.host.isEmpty ||
        uri.userInfo.isNotEmpty ||
        uri.hasQuery ||
        uri.hasFragment ||
        (uri.scheme != 'https' &&
            !(kDebugMode && uri.scheme == 'http' && _local(uri.host)))) {
      throw const CloudError(
        'Use an HTTPS server address. Local HTTP is available only in development builds.',
      );
    }
    if (apiKey.trim().isEmpty) {
      throw const CloudError(
        'Enter the Firebase web API key for your project.',
      );
    }
    if (emulator.isNotEmpty &&
        (!kDebugMode || !_local(Uri.parse('http://$emulator').host))) {
      throw const CloudError(
        'The Auth emulator is restricted to local development builds.',
      );
    }
  }
  static bool _local(String host) =>
      const ['localhost', '127.0.0.1', '10.0.2.2'].contains(host);
  bool get signedIn => _idToken != null;

  Future<Map<String, dynamic>> _request(
    String method,
    Uri url, {
    Object? body,
    String? token,
    bool form = false,
  }) async {
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 8);
    try {
      final request = await client
          .openUrl(method, url)
          .timeout(const Duration(seconds: 10));
      request.followRedirects = false;
      request.headers.contentType = ContentType(
        'application',
        form ? 'x-www-form-urlencoded' : 'json',
        charset: 'utf-8',
      );
      if (token != null) request.headers.set('Authorization', 'Bearer $token');
      if (body != null) request.write(form ? body : jsonEncode(body));
      final response = await request.close().timeout(
        const Duration(seconds: 15),
      );
      final raw = await utf8.decoder
          .bind(response)
          .join()
          .timeout(const Duration(seconds: 15));
      if (response.statusCode < 200 || response.statusCode >= 300) {
        if (response.statusCode == 401) {
          throw const CloudError('Session expired. Sign in again.');
        }
        if (response.statusCode == 409) {
          throw const CloudError(
            'A backup with this scan ID has different data.',
          );
        }
        if (url.host.contains('identitytoolkit') ||
            url.path.contains('identitytoolkit')) {
          String code = '';
          try {
            code = jsonDecode(raw)['error']['message'] as String;
          } catch (_) {
            /* Generic response below. */
          }
          if (code.startsWith('WEAK_PASSWORD')) {
            throw const CloudError(
              'Choose a password with at least six characters.',
            );
          }
          if (code == 'EMAIL_EXISTS') {
            throw const CloudError(
              'This email already has an account. Try signing in.',
            );
          }
          throw const CloudError(
            'Sign-in failed. Check your email, password and Firebase configuration.',
          );
        }
        throw CloudError(
          'Backup server returned ${response.statusCode}. Your local scans are safe.',
        );
      }
      return raw.isEmpty ? {} : (jsonDecode(raw) as Map<String, dynamic>);
    } on CloudError {
      rethrow;
    } catch (_) {
      throw const CloudError(
        'Could not connect. Check your connection and server settings. Local scanning still works.',
      );
    } finally {
      client.close(force: true);
    }
  }

  Uri _auth(String action) => emulator.isEmpty
      ? Uri.https('identitytoolkit.googleapis.com', '/v1/accounts:$action', {
          'key': apiKey,
        })
      : Uri.http(
          emulator,
          '/identitytoolkit.googleapis.com/v1/accounts:$action',
          {'key': apiKey},
        );

  Future<void> signIn(
    String address,
    String password, {
    bool create = false,
  }) async {
    final result = await _request(
      'POST',
      _auth(create ? 'signUp' : 'signInWithPassword'),
      body: {
        'email': address.trim(),
        'password': password,
        'returnSecureToken': true,
      },
    );
    _idToken = result['idToken'];
    _refreshToken = result['refreshToken'];
    uid = result['localId'];
    email = result['email'];
    _expires = DateTime.now().add(
      Duration(seconds: int.parse(result['expiresIn'].toString()) - 60),
    );
  }

  Future<String> _token() async {
    if (_idToken == null) throw const CloudError('Sign in first.');
    if (DateTime.now().isAfter(_expires)) {
      final url = emulator.isEmpty
          ? Uri.https('securetoken.googleapis.com', '/v1/token', {
              'key': apiKey,
            })
          : Uri.http(emulator, '/securetoken.googleapis.com/v1/token', {
              'key': apiKey,
            });
      final result = await _request(
        'POST',
        url,
        form: true,
        body: Uri(
          queryParameters: {
            'grant_type': 'refresh_token',
            'refresh_token': _refreshToken!,
          },
        ).query,
      );
      _idToken = result['id_token'];
      _refreshToken = result['refresh_token'];
      _expires = DateTime.now().add(
        Duration(seconds: int.parse(result['expires_in'].toString()) - 60),
      );
    }
    return _idToken!;
  }

  Uri _api(String path, [Map<String, String>? query]) =>
      Uri.parse('${apiUrl.replaceAll(RegExp(r'/+$'), '')}$path')
          .replace(queryParameters: query);
  Future<void> save(String id, Map<String, dynamic> result) async {
    await _request(
      'PUT',
      _api('/v1/scans/${Uri.encodeComponent(id)}'),
      body: result,
      token: await _token(),
    );
  }

  Future<Map<String, dynamic>> list({String? after}) async => _request(
    'GET',
    _api('/v1/scans', {'limit': '100', 'after': ?after}),
    token: await _token(),
  );
  Future<void> deleteAll() async {
    await _request('DELETE', _api('/v1/scans'), token: await _token());
  }

  void signOut() {
    _idToken = null;
    _refreshToken = null;
    uid = null;
    email = null;
  }
}

class CloudError implements Exception {
  final String message;
  const CloudError(this.message);
  @override
  String toString() => message;
}
