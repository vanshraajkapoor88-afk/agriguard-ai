import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';
import 'package:path_provider/path_provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'classifier.dart';
import 'backup_page.dart';

const forest = Color(0xFF173F32),
    cream = Color(0xFFF5F5EC),
    lime = Color(0xFFDCEB98),
    muted = Color(0xFF627168);
void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const AgriGuardApp());
}

class AgriGuardApp extends StatelessWidget {
  const AgriGuardApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'AgriGuard',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: cream,
      colorScheme: ColorScheme.fromSeed(
        seedColor: forest,
        primary: forest,
        surface: cream,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: cream,
        foregroundColor: forest,
      ),
      cardTheme: CardThemeData(
        color: Colors.white,
        elevation: 0,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 18),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
          ),
        ),
      ),
    ),
    home: const FieldHome(),
  );
}

class FieldHome extends StatefulWidget {
  const FieldHome({super.key});
  @override
  State<FieldHome> createState() => _FieldHomeState();
}

class _FieldHomeState extends State<FieldHome> {
  final classifier = LeafClassifier(), picker = ImagePicker();
  final List<Map<String, dynamic>> history = [];
  int page = 0;
  String? error;
  bool busy = true, isExample = false;
  Uint8List? photo;
  LeafResult? result;
  @override
  void initState() {
    super.initState();
    initialise();
  }

  Future<void> initialise() async {
    try {
      await classifier.load();
      final prefs = await SharedPreferences.getInstance();
      history.addAll(
        (jsonDecode(prefs.getString('scan_history_v1') ?? '[]') as List)
            .cast<Map<String, dynamic>>(),
      );
      final lost = await picker.retrieveLostData();
      if (!lost.isEmpty && lost.files?.isNotEmpty == true) {
        photo = await lost.files!.first.readAsBytes();
      }
    } catch (e) {
      error = 'The local model could not start. $e';
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  void dispose() {
    classifier.close();
    super.dispose();
  }

  Future<void> choose(ImageSource source) async {
    try {
      final picked = await picker.pickImage(
        source: source,
        maxWidth: 2048,
        maxHeight: 2048,
        imageQuality: 95,
      );
      if (picked == null) return;
      final bytes = await picked.readAsBytes();
      if (mounted) {
        setState(() {
          photo = bytes;
          result = null;
          error = null;
          isExample = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(
          () => error =
              'Could not open photo. Check camera access or try the gallery.',
        );
      }
    }
  }

  Future<void> example() async {
    final data = await rootBundle.load('assets/verification_leaf.png');
    if (mounted) {
      setState(() {
        photo = data.buffer.asUint8List();
        result = null;
        error = null;
        isExample = true;
      });
    }
  }

  Future<void> analyse() async {
    if (photo == null || busy || !classifier.ready) return;
    setState(() {
      busy = true;
      error = null;
    });
    try {
      final prediction = await classifier.classify(photo!);
      if (!isExample) {
        final dir = await getApplicationDocumentsDirectory();
        final id = DateTime.now().microsecondsSinceEpoch.toString();
        final file = File('${dir.path}/scan_$id.jpg');
        await file.writeAsBytes(photo!);
        history.insert(0, {
          'id': id,
          'path': file.path,
          'time': DateTime.now().toIso8601String(),
          'name': prediction.top['name'],
          'score': prediction.top['score'],
          'uncertain': prediction.uncertain,
          'backup': {
            'captured_at': DateTime.now().toUtc().toIso8601String(),
            'model_sha256': classifier.metadata['model_sha256'],
            'scores': {
              for (final item in prediction.ranked)
                item['id'] as String: item['score'],
            },
          },
        });
        while (history.length > 50) {
          final old = File(history.removeLast()['path']);
          if (await old.exists()) await old.delete();
        }
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString('scan_history_v1', jsonEncode(history));
      }
      if (mounted) setState(() => result = prediction);
    } catch (e) {
      if (mounted) setState(() => error = 'Analysis failed: $e');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> clearHistory() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Delete scan history?'),
        content: const Text(
          'Remove all saved photos and results from this device?',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(c, false),
            child: const Text('Keep'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(c, true),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;
    for (final r in history) {
      final f = File(r['path']);
      if (await f.exists()) await f.delete();
    }
    history.clear();
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('scan_history_v1');
    if (mounted) setState(() {});
  }

  Future<void> persistHistory() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('scan_history_v1', jsonEncode(history));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: const Row(
        children: [
          Icon(Icons.eco_rounded, size: 30),
          SizedBox(width: 9),
          Text(
            'AgriGuard',
            style: TextStyle(fontWeight: FontWeight.w800, letterSpacing: -.7),
          ),
        ],
      ),
      actions: [
        Padding(
          padding: const EdgeInsets.only(right: 16),
          child: Chip(
            avatar: Icon(
              classifier.ready
                  ? Icons.offline_bolt_rounded
                  : Icons.hourglass_top,
              size: 17,
            ),
            label: Text(
              classifier.ready ? 'ON DEVICE' : 'LOADING',
              style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700),
            ),
          ),
        ),
      ],
    ),
    body: SafeArea(
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 680),
          child: IndexedStack(
            index: page,
            children: [
              scanPage(),
              historyPage(),
              aboutPage(),
              BackupPage(history: history, persist: persistHistory),
            ],
          ),
        ),
      ),
    ),
    bottomNavigationBar: NavigationBar(
      selectedIndex: page,
      onDestinationSelected: (p) => setState(() => page = p),
      indicatorColor: lime,
      destinations: const [
        NavigationDestination(
          icon: Icon(Icons.document_scanner_outlined),
          selectedIcon: Icon(Icons.document_scanner),
          label: 'Scan',
        ),
        NavigationDestination(
          icon: Icon(Icons.history_rounded),
          label: 'Field journal',
        ),
        NavigationDestination(
          icon: Icon(Icons.info_outline_rounded),
          label: 'About model',
        ),
        NavigationDestination(
          icon: Icon(Icons.cloud_outlined),
          label: 'Backup',
        ),
      ],
    ),
  );

  Widget scanPage() => ListView(
    padding: const EdgeInsets.fromLTRB(22, 12, 22, 24),
    children: [
      const Text(
        'YOUR POCKET FIELD COMPANION',
        style: TextStyle(
          fontSize: 10,
          letterSpacing: 2,
          color: muted,
          fontWeight: FontWeight.w800,
        ),
      ),
      const SizedBox(height: 12),
      const Text(
        'A closer look\nat your crop.',
        style: TextStyle(
          fontSize: 38,
          height: 1.08,
          letterSpacing: -1.5,
          fontWeight: FontWeight.w800,
          color: forest,
        ),
      ),
      const SizedBox(height: 12),
      const Text(
        'Experimental tomato leaf screening. Your photo stays on this phone.',
        style: TextStyle(color: muted, fontSize: 15, height: 1.5),
      ),
      const SizedBox(height: 22),
      Container(
        height: photo == null ? 210 : 250,
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(
          color: const Color(0xFFE6EBDD),
          borderRadius: BorderRadius.circular(26),
        ),
        child: photo == null
            ? const Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.center_focus_strong_rounded,
                    size: 60,
                    color: forest,
                  ),
                  SizedBox(height: 14),
                  Text(
                    'One leaf. Good light. Clear focus.',
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      color: forest,
                    ),
                  ),
                  SizedBox(height: 8),
                  Text(
                    'Fill the frame with a tomato leaf',
                    style: TextStyle(color: muted),
                  ),
                ],
              )
            : Image.memory(photo!, fit: BoxFit.cover, gaplessPlayback: true),
      ),
      const SizedBox(height: 16),
      Row(
        children: [
          Expanded(
            child: FilledButton.icon(
              onPressed: busy ? null : () => choose(ImageSource.camera),
              icon: const Icon(Icons.camera_alt_outlined),
              label: const Text('Camera'),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: OutlinedButton.icon(
              onPressed: busy ? null : () => choose(ImageSource.gallery),
              style: OutlinedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 18),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(18),
                ),
              ),
              icon: const Icon(Icons.photo_library_outlined),
              label: const Text('Gallery'),
            ),
          ),
        ],
      ),
      if (photo != null) ...[
        const SizedBox(height: 12),
        FilledButton.icon(
          onPressed: busy || !classifier.ready ? null : analyse,
          icon: busy
              ? const SizedBox(
                  width: 18,
                  height: 18,
                  child: CircularProgressIndicator(strokeWidth: 2),
                )
              : const Icon(Icons.auto_awesome_outlined),
          label: Text(busy ? 'Analysing locally…' : 'Analyse leaf offline'),
        ),
      ],
      TextButton(
        onPressed: busy ? null : example,
        child: const Text('Try a labelled verification photo'),
      ),
      if (isExample)
        note(
          'Verification example',
          'A held-out dataset photo. Its label is never passed into the classifier, and it is not saved to your journal.',
          Icons.science_outlined,
        ),
      if (error != null)
        note('Could not complete', error!, Icons.error_outline),
      if (result != null) resultCard(result!),
      const SizedBox(height: 8),
      note(
        'Know the limits',
        'Five tomato leaf classes only. Other crops, nutrient stress or an unfamiliar disease can still receive a high score. This app cannot confirm a diagnosis.',
        Icons.info_outline,
      ),
    ],
  );

  Widget resultCard(LeafResult r) => Card(
    margin: const EdgeInsets.only(top: 12, bottom: 12),
    child: Padding(
      padding: const EdgeInsets.all(22),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                r.uncertain ? Icons.help_outline : Icons.eco_outlined,
                color: forest,
              ),
              const SizedBox(width: 8),
              Text(
                r.uncertain ? 'UNCERTAIN RESULT' : 'POSSIBLE MATCH',
                style: const TextStyle(
                  fontSize: 11,
                  letterSpacing: 1.6,
                  color: muted,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Text(
            r.uncertain ? 'Please check again' : r.top['name'],
            style: const TextStyle(
              fontSize: 28,
              height: 1.15,
              fontWeight: FontWeight.w800,
              color: forest,
            ),
          ),
          const SizedBox(height: 10),
          Text(
            r.uncertain
                ? 'The model did not meet the prototype score and separation rules. Retake a clear photo or ask an agricultural expert.'
                : 'A model suggestion for a supported tomato leaf class. Check symptoms with a qualified agricultural expert.',
            style: const TextStyle(color: muted, height: 1.5),
          ),
          const Divider(height: 32),
          const Text(
            'MODEL SCORES · UNCALIBRATED',
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w800,
              color: muted,
              letterSpacing: 1,
            ),
          ),
          const SizedBox(height: 12),
          ...r.ranked
              .take(3)
              .map(
                (item) => Padding(
                  padding: const EdgeInsets.only(bottom: 13),
                  child: Column(
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              item['name'],
                              style: const TextStyle(
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          Text(
                            '${((item['score'] as double) * 100).toStringAsFixed(1)}%',
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      LinearProgressIndicator(
                        value: item['score'],
                        backgroundColor: cream,
                        color: forest,
                        minHeight: 5,
                        borderRadius: BorderRadius.circular(9),
                      ),
                    ],
                  ),
                ),
              ),
          Text(
            '${r.milliseconds.toStringAsFixed(1)} ms · model call on this device',
            style: const TextStyle(fontSize: 11, color: muted),
          ),
          const SizedBox(height: 16),
          const Text(
            'NEXT STEP',
            style: TextStyle(
              fontSize: 10,
              letterSpacing: 1,
              fontWeight: FontWeight.w800,
              color: muted,
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            'Record the affected crop and visible symptoms. Seek local agricultural advice before choosing treatment. A photo result does not determine pesticide choice or dosage.',
            style: TextStyle(height: 1.5),
          ),
        ],
      ),
    ),
  );

  Widget historyPage() => ListView(
    padding: const EdgeInsets.all(22),
    children: [
      const Text(
        'Field journal',
        style: TextStyle(
          fontSize: 32,
          fontWeight: FontWeight.w800,
          color: forest,
        ),
      ),
      const SizedBox(height: 8),
      const Text(
        'Up to 50 scans stored here. Optional result backups are managed in the Backup tab.',
        style: TextStyle(color: muted),
      ),
      const SizedBox(height: 22),
      if (history.isEmpty)
        note(
          'Your first observation starts here',
          'Scan a leaf to save a photo and model result. Verification examples stay out of your journal.',
          Icons.book_outlined,
        ),
      ...history.map(
        (r) => Card(
          child: ListTile(
            contentPadding: const EdgeInsets.all(12),
            leading: ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Image.file(
                File(r['path']),
                width: 56,
                height: 64,
                fit: BoxFit.cover,
                errorBuilder: (_, e, s) =>
                    const Icon(Icons.broken_image_outlined),
              ),
            ),
            title: Text(
              r['uncertain'] == true ? 'Uncertain result' : r['name'],
              style: const TextStyle(fontWeight: FontWeight.w700),
            ),
            subtitle: Text(
              '${r['time'].toString().replaceFirst('T', ' ').substring(0, 16)}\nModel score: ${((r['score'] as num) * 100).toStringAsFixed(1)}%',
            ),
            isThreeLine: true,
          ),
        ),
      ),
      if (history.isNotEmpty)
        TextButton.icon(
          onPressed: clearHistory,
          icon: const Icon(Icons.delete_outline),
          label: const Text('Clear local history'),
        ),
    ],
  );

  Widget aboutPage() => ListView(
    padding: const EdgeInsets.all(22),
    children: [
      const Text(
        'Small model.\nLocal decisions.',
        style: TextStyle(
          fontSize: 34,
          height: 1.1,
          fontWeight: FontWeight.w800,
          color: forest,
        ),
      ),
      const SizedBox(height: 20),
      note(
        'What runs on your phone',
        '${classifier.ready ? classifier.metadata['architecture'] : 'MobileNet'}, fine-tuned with quantization-aware training and exported as INT8 TensorFlow Lite. No server or login is required to scan.',
        Icons.memory_outlined,
      ),
      note(
        'Supported scope',
        'Tomato: early blight, late blight, healthy leaf, yellow leaf curl disease and spider mite damage. Research prototype; field performance is untested.',
        Icons.eco_outlined,
      ),
      note(
        'Reading the result',
        'A model score is not an established probability of disease. The uncertain rule uses score <70% or top-two gap <15 points. These thresholds are unvalidated.',
        Icons.analytics_outlined,
      ),
      note(
        'Dataset and evidence',
        'PlantVillage · Mohanty, Hughes & Salathé (2016). DOI: 10.3389/fpls.2016.01419. A small, leaf-group-separated subset of controlled-background photos was used. Verification photo: PlantVillage contributors, CC BY-SA 3.0; converted from JPEG to PNG.',
        Icons.science_outlined,
      ),
      note(
        'FUTURIX 2026 · Team 033_OPEN',
        'Offline mobile inference demonstration. Model training and optimisation happen on a computer; the phone performs inference only.',
        Icons.groups_outlined,
      ),
      if (classifier.ready)
        Padding(
          padding: const EdgeInsets.all(12),
          child: Text(
            'Model SHA-256\n${classifier.metadata['model_sha256']}',
            style: const TextStyle(fontSize: 10, color: muted),
          ),
        ),
    ],
  );

  Widget note(String title, String body, IconData icon) => Container(
    margin: const EdgeInsets.only(bottom: 12),
    padding: const EdgeInsets.all(18),
    decoration: BoxDecoration(
      color: const Color(0xFFE9EDDF),
      borderRadius: BorderRadius.circular(20),
    ),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, color: forest, size: 22),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: const TextStyle(
                  fontWeight: FontWeight.w800,
                  color: forest,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                body,
                style: const TextStyle(fontSize: 13, height: 1.5, color: muted),
              ),
            ],
          ),
        ),
      ],
    ),
  );
}
