import 'dart:convert';
import 'dart:math' as math;

import 'package:crypto/crypto.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:image/image.dart' as img;
import 'package:tflite_flutter/tflite_flutter.dart';

class LeafResult {
  final List<Map<String, dynamic>> ranked;
  final double milliseconds;
  final bool uncertain;
  const LeafResult(this.ranked, this.milliseconds, this.uncertain);
  Map<String, dynamic> get top => ranked.first;
}

bool uncertainScores(
  List<double> sortedScores, {
  double minScore = .70,
  double minMargin = .15,
}) =>
    sortedScores.length < 2 ||
    sortedScores.first < minScore ||
    sortedScores[0] - sortedScores[1] < minMargin;

/// Mirrors Python: EXIF, RGB, half-pixel bilinear resize, [-1,1], INT8.
List<List<List<List<int>>>> prepareInput(Map<String, dynamic> args) {
  final decoded = img.decodeImage(args['bytes'] as Uint8List);
  if (decoded == null) {
    throw const FormatException('Cannot decode image; try JPEG or PNG.');
  }
  final image = img.bakeOrientation(decoded);
  final n = args['size'] as int;
  final scale = args['scale'] as double;
  final zero = args['zero'] as int;
  final scratch = Float32List(1);
  double f32(double value) {
    scratch[0] = value;
    return scratch[0];
  }

  int roundEven(double value) {
    final lower = value.floor();
    if (value - lower == .5) return lower.isEven ? lower : lower + 1;
    return value.round();
  }

  int quantize(double c) {
    // NumPy reference uses float32 at each operation and rint ties-to-even.
    final normalized = f32(f32(c / 127.5) - 1.0);
    final shifted = f32(f32(normalized / scale) + zero);
    return roundEven(shifted).clamp(-128, 127);
  }

  return [
    List.generate(n, (y) {
      final sy = ((y + .5) * image.height / n - .5).clamp(
        0.0,
        image.height - 1.0,
      );
      final y0 = sy.floor(), y1 = math.min(sy.floor() + 1, image.height - 1);
      final wy = sy - y0;
      return List.generate(n, (x) {
        final sx = ((x + .5) * image.width / n - .5).clamp(
          0.0,
          image.width - 1.0,
        );
        final x0 = sx.floor(), x1 = math.min(sx.floor() + 1, image.width - 1);
        final wx = sx - x0;
        final a = image.getPixel(x0, y0), b = image.getPixel(x1, y0);
        final c = image.getPixel(x0, y1), d = image.getPixel(x1, y1);
        return [
          [a.r, b.r, c.r, d.r],
          [a.g, b.g, c.g, d.g],
          [a.b, b.b, c.b, d.b],
        ].map((v) {
          final top = v[0] * (1 - wx) + v[1] * wx,
              bottom = v[2] * (1 - wx) + v[3] * wx;
          return quantize((top * (1 - wy) + bottom * wy + .5).floorToDouble());
        }).toList();
      });
    }),
  ];
}

class LeafClassifier {
  Interpreter? _interpreter;
  IsolateInterpreter? _worker;
  late Map<String, dynamic> metadata;
  late List<Map<String, dynamic>> labels;
  bool get ready => _worker != null;
  String get runtimeVersion => version;
  Future<void> load() async {
    metadata = jsonDecode(
      await rootBundle.loadString('assets/model_metadata.json'),
    );
    labels = (metadata['labels'] as List).cast<Map<String, dynamic>>();
    final asset = await rootBundle.load('assets/agriguard_int8.tflite');
    final bytes = asset.buffer.asUint8List(
      asset.offsetInBytes,
      asset.lengthInBytes,
    );
    if (sha256.convert(bytes).toString() != metadata['model_sha256']) {
      throw StateError(
        'Model does not match the label/preprocessing manifest.',
      );
    }
    final options = InterpreterOptions()..threads = 2;
    try {
      _interpreter = Interpreter.fromBuffer(bytes, options: options);
    } finally {
      options.delete();
    }
    final input = _interpreter!.getInputTensor(0),
        output = _interpreter!.getOutputTensor(0);
    final size = metadata['input_size'] as int;
    if (input.type != TensorType.int8 ||
        output.type != TensorType.int8 ||
        input.shape.toString() != [1, size, size, 3].toString() ||
        output.shape.toString() != [1, labels.length].toString()) {
      throw StateError('Unsupported tensor contract.');
    }
    for (final pair in [(input, 'input'), (output, 'output')]) {
      final expected = metadata['tensor_contract'][pair.$2];
      if (pair.$1.params.scale != expected['scale'] ||
          pair.$1.params.zeroPoint != expected['zero_point']) {
        throw StateError(
          'Runtime quantization differs from manifest: ${pair.$2}, '
          '${pair.$1.params.scale}/${pair.$1.params.zeroPoint} vs '
          '${expected['scale']}/${expected['zero_point']}',
        );
      }
    }
    _worker = await IsolateInterpreter.create(address: _interpreter!.address);
  }

  Future<List<List<List<List<int>>>>> preprocess(Uint8List bytes) async {
    if (!ready) throw StateError('Local model not ready.');
    final input = _interpreter!.getInputTensor(0);
    final args = <String, dynamic>{
      'bytes': bytes,
      'size': metadata['input_size'],
      'scale': input.params.scale,
      'zero': input.params.zeroPoint,
    };
    return compute(prepareInput, args);
  }

  Future<LeafResult> classify(Uint8List bytes) async {
    final data = await preprocess(bytes);
    final output = _interpreter!.getOutputTensor(0);
    final scores = [List<int>.filled(labels.length, 0)];
    final watch = Stopwatch()..start();
    await _worker!.run(data, scores);
    watch.stop();
    final ranked = List.generate(
      labels.length,
      (i) => <String, dynamic>{
        ...labels[i],
        'score':
            ((scores[0][i] - output.params.zeroPoint) * output.params.scale)
                .clamp(0.0, 1.0),
      },
    )..sort((a, b) => (b['score'] as double).compareTo(a['score'] as double));
    return LeafResult(
      ranked,
      watch.elapsedMicroseconds / 1000,
      uncertainScores(ranked.map((r) => r['score'] as double).toList()),
    );
  }

  Future<void> close() async {
    await _worker?.close();
    _interpreter?.close();
  }
}
