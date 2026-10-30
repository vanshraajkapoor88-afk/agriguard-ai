"""Export the trained float layer weights without version-specific Keras config.

Reads the original run's HDF5 checkpoint and its matching architecture config.
Only the four weighted MobileNet layer types are accepted; nothing is guessed.
"""
import json
from pathlib import Path
import zipfile
import h5py
import numpy as np


def export(directory):
    directory=Path(directory)
    with zipfile.ZipFile(directory/'mobilenet_float.keras') as z:
        config=json.loads(z.read('config.json'))['config']['layers']
    mapping={'Conv2D':'conv2d','DepthwiseConv2D':'depthwise_conv2d',
             'BatchNormalization':'batch_normalization','Dense':'dense'}
    counts={k:0 for k in mapping}
    arrays={};manifest=[]
    with h5py.File(directory/'float.weights.h5','r') as f:
        for layer in config:
            cls=layer['class_name']
            if cls not in mapping:continue
            i=counts[cls];counts[cls]+=1
            group=mapping[cls]+(f'_{i}' if i else '')
            variables=f['layers'][group]['vars']
            keys=[]
            for j in sorted(variables.keys(),key=int):
                key=f'array_{len(arrays)}';arrays[key]=variables[j][()];keys.append(key)
            manifest.append({'name':layer['config']['name'],'class':cls,'arrays':keys})
    arrays['manifest']=np.asarray(json.dumps(manifest))
    np.savez_compressed(directory/'float_checkpoint.npz',**arrays)
    print('Portable float checkpoint:',len(manifest),'weighted layers,',len(arrays)-1,'arrays')


if __name__=='__main__':export('edge/artifacts')
