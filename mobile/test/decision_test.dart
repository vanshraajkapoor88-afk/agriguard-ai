import 'package:flutter_test/flutter_test.dart';
import 'package:agriguard_mobile/classifier.dart';

void main() {
  test('uncertainty reflects both score and competing classes', () {
    expect(uncertainScores([.78, .75, .01]), isTrue);
    expect(uncertainScores([.69, .15, .10]), isTrue);
    expect(uncertainScores([.85, .10, .05]), isFalse);
    expect(uncertainScores([]), isTrue);
  });
}
