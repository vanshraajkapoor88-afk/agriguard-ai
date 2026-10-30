"""Generate test-only Dart vectors for full on-device held-out validation.

These public PlantVillage JPEGs are compiled only into the integration-test app,
never the lib/main.dart production APK. Dataset attribution: CC BY-SA 3.0,
Mohanty, Hughes & Salathe (2016), doi:10.3389/fpls.2016.01419.
"""
import base64
import json
import os
from pathlib import Path
os.environ.setdefault('TF_USE_LEGACY_KERAS','1')
import tensorflow as tf
from train_export import load_split, tflite_evaluate

root=Path(__file__).resolve().parents[1]
artifacts=root/'edge/artifacts'
meta=json.loads((artifacts/'model_metadata.json').read_text())
labels=[entry['id'] for entry in meta['labels']]
x,y,paths=load_split(root/'edge/data','test',labels)
metrics,_,scores=tflite_evaluate((artifacts/'agriguard_int8.tflite').read_bytes(),x,y,labels)
canonical=json.loads((artifacts/'metrics.json').read_text())['qat_int8']['test_accuracy']
if abs(metrics['test_accuracy']-canonical)>0.01:
    raise RuntimeError('Reference runtime accuracy differs from canonical evaluation')
samples=[{'actual':int(y[i]),'reference':max(range(len(labels)),key=lambda j:scores[i][j]),
          'scores':scores[i], 'image':base64.b64encode(Path(path).read_bytes()).decode('ascii')}
         for i,path in enumerate(paths)]
target=root/'mobile/integration_test/runtime_validation_data.dart'
target.write_text('// Generated test-only public PlantVillage images, CC BY-SA 3.0.\n'
    '// See edge/README.md and edge/artifacts/dataset_manifest.json for attribution.\n'
    f'const referenceRuntime = {json.dumps(tf.__version__)};\n'
    f'const referenceAccuracy = {metrics["test_accuracy"]!r};\n'
    f'const validationClasses = <String>{json.dumps(labels)};\n'
    f'const validationSamples = <Map<String,dynamic>>{json.dumps(samples,separators=(",",":"))};\n',encoding='utf-8')
print(json.dumps({'samples':len(samples),'reference_accuracy':metrics['test_accuracy'],
    'source_bytes':target.stat().st_size,'runtime':tf.__version__}))
