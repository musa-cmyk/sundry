"""Menyimpan ulang bobot MODNet (Apache-2.0) sebagai 16-bit; ONNX Runtime mengembalikannya ke 32-bit saat dimuat.
Pakai: python perkecil-model.py modnet.onnx modnet-fp16w.onnx"""
import sys
import numpy as np
import onnx
from onnx import TensorProto, helper, numpy_helper

m = onnx.load(sys.argv[1])
g = m.graph
baru, ubah = [], []
for t in g.initializer:
    if t.data_type == TensorProto.FLOAT and np.prod(t.dims) >= 256:
        a = numpy_helper.to_array(t)
        if np.abs(a).max() < 65000:
            ubah.append(numpy_helper.from_array(a.astype(np.float16), t.name + "_f16"))
            baru.append(helper.make_node("Cast", [t.name + "_f16"], [t.name], to=TensorProto.FLOAT))
            continue
    ubah.append(t)
del g.initializer[:]
g.initializer.extend(ubah)
nodes = list(g.node)
del g.node[:]
g.node.extend(baru + nodes)
m.metadata_props.add(key="asal", value="https://github.com/ZHKKKe/MODNet (Apache-2.0), ekspor ONNX: huggingface.co/Xenova/modnet; bobot disimpan 16-bit untuk Olahin")
onnx.checker.check_model(m)
onnx.save(m, sys.argv[2])
