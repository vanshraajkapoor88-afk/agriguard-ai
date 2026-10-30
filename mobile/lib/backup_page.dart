import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'cloud.dart';

class BackupPage extends StatefulWidget {
  final List<Map<String, dynamic>> history;
  final Future<void> Function() persist;
  const BackupPage({super.key, required this.history, required this.persist});
  @override
  State<BackupPage> createState() => _BackupPageState();
}

class _BackupPageState extends State<BackupPage> {
  final server = TextEditingController(text: CloudBackup.defaultApi);
  final key = TextEditingController(text: CloudBackup.defaultKey);
  final email = TextEditingController(), password = TextEditingController();
  CloudBackup? cloud;
  bool busy = false;
  String? message;
  List<dynamic> remote = [];
  String? cursor;
  @override
  void initState() {
    super.initState();
    restoreSettings();
  }

  Future<void> restoreSettings() async {
    final prefs = await SharedPreferences.getInstance();
    if (!mounted) return;
    server.text = prefs.getString('backup_server') ?? server.text;
    key.text = prefs.getString('backup_public_api_key') ?? key.text;
  }

  @override
  void dispose() {
    cloud?.signOut();
    server.dispose();
    key.dispose();
    email.dispose();
    password.dispose();
    super.dispose();
  }

  Future<void> run(Future<void> Function() action) async {
    setState(() {
      busy = true;
      message = null;
    });
    try {
      await action();
    } catch (e) {
      if (mounted) setState(() => message = '$e');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> login(bool create) => run(() async {
    final client = CloudBackup(
      apiUrl: server.text.trim(),
      apiKey: key.text.trim(),
    );
    try {
      await client.signIn(email.text, password.text, create: create);
    } finally {
      password.clear();
    }
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('backup_server', server.text.trim());
    await prefs.setString('backup_public_api_key', key.text.trim());
    if (!mounted) {
      client.signOut();
      return;
    }
    setState(() {
      cloud = client;
      remote = [];
      cursor = null;
      message =
          'Signed in. Backups happen only when you tap the backup button.';
    });
  });
  Future<void> backup() => run(() async {
    var saved = 0, skipped = 0;
    // Snapshot protects the iteration if the local journal changes on another tab.
    for (final scan in List<Map<String, dynamic>>.from(widget.history)) {
      if (scan['backup'] == null) {
        skipped++;
        continue;
      }
      await cloud!.save(
        scan['id'] as String,
        Map<String, dynamic>.from(scan['backup']),
      );
      scan['backed_up_uid'] = cloud!.uid;
      await widget.persist();
      saved++;
      if (mounted) setState(() => message = '$saved result(s) saved.');
    }
    if (mounted) {
      setState(
        () => message =
            '$saved result(s) backed up. $skipped older result(s) lack the full score record and were skipped. Photos stay on this device.',
      );
    }
    await loadRemote();
  });
  Future<void> loadRemote({bool more = false}) async {
    final response = await cloud!.list(after: more ? cursor : null);
    if (mounted) {
      setState(() {
        remote = [...(more ? remote : []), ...response['items'] as List];
        cursor = response['next_cursor'];
      });
    }
  }

  Future<void> removeRemote() async {
    final yes = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Delete all account backups?'),
        content: const Text(
          'Remove all backed-up results for this account. Your local photos and journal will remain.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(c, false),
            child: const Text('Keep'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(c, true),
            child: const Text('Delete backups'),
          ),
        ],
      ),
    );
    if (yes != true) return;
    await run(() async {
      await cloud!.deleteAll();
      for (final scan in widget.history) {
        if (scan['backed_up_uid'] == cloud!.uid) {
          scan.remove('backed_up_uid');
        }
      }
      await widget.persist();
      if (mounted) {
        setState(() {
          remote = [];
          cursor = null;
          message = 'Account backups deleted. Local scans remain.';
        });
      }
    });
  }

  Widget field(
    TextEditingController controller,
    String label, {
    bool secret = false,
  }) => Padding(
    padding: const EdgeInsets.only(bottom: 12),
    child: TextField(
      controller: controller,
      obscureText: secret,
      enabled: !busy,
      autocorrect: false,
      enableSuggestions: !secret,
      keyboardType: label == 'Email'
          ? TextInputType.emailAddress
          : TextInputType.text,
      decoration: InputDecoration(
        labelText: label,
        border: const OutlineInputBorder(),
      ),
    ),
  );
  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.all(22),
    children: [
      const Text(
        'Account & backup',
        style: TextStyle(fontSize: 30, fontWeight: FontWeight.w800),
      ),
      const SizedBox(height: 12),
      const Text(
        'Optional backup of dates, model version and result scores. Photos never leave your phone. Scanning needs no account.',
      ),
      const SizedBox(height: 20),
      if (cloud?.signedIn != true) ...[
        ExpansionTile(
          title: const Text('Connection settings'),
          initiallyExpanded: server.text.isEmpty,
          children: [
            field(server, 'Backup server URL'),
            field(key, 'Firebase web API key'),
          ],
        ),
        const SizedBox(height: 16),
        field(email, 'Email'),
        field(password, 'Password', secret: true),
        FilledButton(
          onPressed: busy ? null : () => login(false),
          child: const Text('Sign in'),
        ),
        TextButton(
          onPressed: busy ? null : () => login(true),
          child: const Text('Create account'),
        ),
        const Text(
          'Sessions last until you close the app or sign out. Passwords and session tokens are not saved on disk.',
          style: TextStyle(fontSize: 12),
        ),
      ] else ...[
        Text(
          'Signed in as ${cloud!.email}',
          style: const TextStyle(fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 12),
        FilledButton.icon(
          onPressed: busy ? null : backup,
          icon: const Icon(Icons.cloud_upload_outlined),
          label: const Text('Back up local results'),
        ),
        OutlinedButton(
          onPressed: busy ? null : () => run(() => loadRemote()),
          child: const Text('Load account backups'),
        ),
        TextButton(
          onPressed: busy
              ? null
              : () => setState(() {
                  cloud!.signOut();
                  cloud = null;
                  remote = [];
                  cursor = null;
                  message = 'Signed out. Local scanning remains available.';
                }),
          child: const Text('Sign out'),
        ),
        ...remote.map((row) {
          final data = row['payload'] as Map;
          return Card(
            child: ListTile(
              leading: const Icon(Icons.cloud_done_outlined),
              title: Text(
                data['uncertain'] == true
                    ? 'Uncertain result'
                    : '${data['class_id']}'
                          .replaceAll('tomato_', '')
                          .replaceAll('_', ' '),
              ),
              subtitle: Text(
                '${data['captured_at']}\nResult metadata · photo stays on original device',
              ),
              isThreeLine: true,
            ),
          );
        }),
        if (cursor != null)
          TextButton(
            onPressed: busy ? null : () => run(() => loadRemote(more: true)),
            child: const Text('Load more'),
          ),
        TextButton.icon(
          onPressed: busy ? null : removeRemote,
          icon: const Icon(Icons.delete_outline),
          label: const Text('Delete account backups'),
        ),
      ],
      if (busy) const LinearProgressIndicator(),
      if (message != null)
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 16),
          child: Text(message!),
        ),
    ],
  );
}
