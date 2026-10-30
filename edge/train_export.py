"""Train MobileNetV1, perform genuine QAT, export and evaluate INT8 TFLite.

Run in WSL2 for CUDA. All metrics come from execution, never constants.
The test split is used only after training/model selection is complete.
"""
import os
os.environ.setdefault("TF_USE_LEGACY_KERAS", "1")
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "1")
import argparse
import hashlib
import json
from pathlib import Path
import random
import time

import numpy as np
from PIL import Image, ImageOps
import tensorflow as tf
import tensorflow_model_optimization as tfmot
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

SIZE = 128
SEED = 33
DISPLAY = {
    "tomato_early_blight": "Early blight",
    "tomato_late_blight": "Late blight",
    "tomato_spider_mites": "Spider mite damage",
    "tomato_yellow_leaf_curl": "Yellow leaf curl disease",
    "tomato_healthy": "Healthy leaf",
}


def resize_rgb(image, size=SIZE):
    """Half-pixel bilinear sampling, edge-clamped, round-half-up to uint8.

    Implemented identically in Dart. No platform-dependent resize defaults.
    """
    source = np.asarray(ImageOps.exif_transpose(image).convert("RGB"), dtype=np.float32)
    h, w, _ = source.shape
    xs = np.clip((np.arange(size) + 0.5) * w / size - 0.5, 0, w - 1)
    ys = np.clip((np.arange(size) + 0.5) * h / size - 0.5, 0, h - 1)
    x0, y0 = xs.astype(int), ys.astype(int)
    x1, y1 = np.minimum(x0 + 1, w - 1), np.minimum(y0 + 1, h - 1)
    wx, wy = (xs - x0)[None, :, None], (ys - y0)[:, None, None]
    top = source[y0[:, None], x0] * (1-wx) + source[y0[:, None], x1] * wx
    bottom = source[y1[:, None], x0] * (1-wx) + source[y1[:, None], x1] * wx
    return np.floor(top * (1-wy) + bottom * wy + 0.5).astype(np.uint8)


def load_split(root, split, labels):
    paths, targets, images = [], [], []
    for index, label in enumerate(labels):
        # A single case-insensitive extension check avoids counting every JPEG
        # twice on Windows, where both *.J* and *.j* match the same files.
        for p in sorted(p for p in (root / split / label).iterdir()
                        if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png"}):
            with Image.open(p) as im:
                # This is also the mobile preprocessing contract: oriented RGB, bilinear resize, [-1, 1].
                a = resize_rgb(im).astype(np.float32)
            images.append(a / 127.5 - 1.0)
            targets.append(index)
            paths.append(str(p))
    return np.asarray(images), np.asarray(targets, dtype=np.int32), paths


def dataset(x, y, batch, training=False):
    ds = tf.data.Dataset.from_tensor_slices((x, y))
    if training:
        ds = ds.shuffle(len(y), seed=SEED)
        def augment(a, b):
            a = tf.image.random_flip_left_right(a)
            a = tf.clip_by_value(tf.image.random_brightness(a, 0.1), -1.0, 1.0)
            return a, b
        ds = ds.map(augment, num_parallel_calls=2)
    return ds.batch(batch).prefetch(2)


def compile_model(model, lr):
    model.compile(optimizer=tf.keras.optimizers.Adam(lr),
                  loss="sparse_categorical_crossentropy", metrics=["accuracy"])


def build_model(num_classes, imagenet=True):
    base = tf.keras.applications.MobileNet(input_shape=(SIZE, SIZE, 3), alpha=0.25,
        include_top=False, weights="imagenet" if imagenet else None, pooling="avg")
    head = tf.keras.layers.Dense(num_classes, activation="softmax", name="disease_scores")(base.output)
    return tf.keras.Model(base.input, head, name="agriguard_mobilenetv1")


def fit_best(model, train, val, epochs, path):
    history = model.fit(train, validation_data=val, epochs=epochs, verbose=2,
                        callbacks=[tf.keras.callbacks.ModelCheckpoint(str(path), monitor="val_accuracy", save_best_only=True, save_weights_only=True)])
    model.load_weights(str(path))
    return {k: [float(v) for v in values] for k, values in history.history.items()}


def tflite_evaluate(blob, x, y, labels):
    interpreter = tf.lite.Interpreter(model_content=blob, num_threads=4)
    interpreter.allocate_tensors()
    floating_tensors = [t["name"] for t in interpreter.get_tensor_details()
                        if np.issubdtype(t["dtype"], np.floating)]
    inp = interpreter.get_input_details()[0]
    out = interpreter.get_output_details()[0]
    predictions, timings, scores = [], [], []
    for a in x:
        tensor = a[None]
        if np.issubdtype(inp["dtype"], np.integer):
            scale, zero = inp["quantization"]
            limits = np.iinfo(inp["dtype"])
            tensor = np.clip(np.rint(tensor / scale + zero), limits.min, limits.max).astype(inp["dtype"])
        start = time.perf_counter()
        interpreter.set_tensor(inp["index"], tensor)
        interpreter.invoke()
        p = interpreter.get_tensor(out["index"])[0].astype(np.float32)
        timings.append((time.perf_counter() - start) * 1000)
        if np.issubdtype(out["dtype"], np.integer):
            scale, zero = out["quantization"]
            p = (p - zero) * scale
        scores.append(p.tolist())
        predictions.append(int(np.argmax(p)))
    report = {"test_accuracy": float(accuracy_score(y, predictions)),
              "classification_report": classification_report(y, predictions, labels=list(range(len(labels))), target_names=labels, output_dict=True, zero_division=0),
              "confusion_matrix": confusion_matrix(y, predictions, labels=list(range(len(labels)))).tolist(),
              "inference_mean_ms": float(np.mean(timings[5:])),
              "inference_p95_ms": float(np.percentile(timings[5:], 95)),
              "benchmark_device": "WSL2 host CPU, 4 threads; NOT phone measurements",
              "size_bytes": len(blob), "sha256": hashlib.sha256(blob).hexdigest(),
              "floating_tensor_count": len(floating_tensors)}
    def details(d):
        return {"shape": d["shape"].tolist(), "dtype": str(np.dtype(d["dtype"])),
                "scale": float(d["quantization"][0]), "zero_point": int(d["quantization"][1])}
    return report, {"input": details(inp), "output": details(out)}, scores


def run(a):
    if tf.__version__.startswith("2.16."):
        # tf-keras 2.16's utility seeds a generator whose randint uses a float
        # bound, rejected by Python 3.12. Seed the public RNGs directly instead.
        random.seed(SEED)
        np.random.seed(SEED)
        tf.random.set_seed(SEED)
    else:
        tf.keras.utils.set_random_seed(SEED)
    gpus = tf.config.list_physical_devices("GPU")
    for g in gpus:
        tf.config.experimental.set_memory_growth(g, True)
    if a.require_gpu and not gpus:
        raise RuntimeError("GPU required but TensorFlow cannot see it")
    print("TensorFlow:", tf.__version__, "GPUs:", gpus, flush=True)
    root, output = Path(a.data), Path(a.output)
    output.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((root / "manifest.json").read_text())
    labels = manifest["classes"]
    # Validate provenance before accepting data.
    seen_groups, seen_pixels = {}, {}
    for r in manifest["records"]:
        for seen, key in [(seen_groups, r["leaf_group"]), (seen_pixels, r["pixel_sha256"])]:
            if seen.setdefault(key, r["split"]) != r["split"]:
                raise ValueError("Cross-split leakage in dataset manifest")
        if hashlib.sha256((root / r["relative_path"]).read_bytes()).hexdigest() != r["sha256"]:
            raise ValueError("Dataset content differs from manifest")
    xt, yt, _ = load_split(root, "train", labels)
    xv, yv, _ = load_split(root, "val", labels)
    for split_name, targets in [("train", yt), ("val", yv)]:
        if len(targets) != sum(r["split"] == split_name for r in manifest["records"]):
            raise ValueError(f"Loaded image count differs from manifest: {split_name}")
    train = dataset(xt, yt, a.batch, True)
    val = dataset(xv, yv, a.batch)

    state_path = output / "training_state.json"
    previous_path = state_path if state_path.exists() else output / "metrics.json"
    previous = json.loads(previous_path.read_text()) if a.export_only or a.resume_qat else None
    if a.export_only or a.resume_qat:
        # Rebuild architecture and use HDF5 weights for cross-runtime portability.
        # Newer InputLayer configs contain fields older legacy Keras cannot read.
        model = build_model(len(labels), imagenet=False)
        for layer in model.layers[:-1]:
            layer.trainable = False
        for layer in model.layers[-35:]:
            if not isinstance(layer, tf.keras.layers.BatchNormalization):
                layer.trainable = True
        if (output / "float_checkpoint.npz").exists():
            with np.load(output / "float_checkpoint.npz", allow_pickle=False) as checkpoint:
                for entry in json.loads(str(checkpoint["manifest"])):
                    layer = model.get_layer(entry["name"])
                    arrays = [checkpoint[key] for key in entry["arrays"]]
                    if [list(w.shape) for w in layer.get_weights()] != [list(w.shape) for w in arrays]:
                        raise ValueError(f"Portable checkpoint shape mismatch: {layer.name}")
                    layer.set_weights(arrays)
        else:
            model.load_weights(output / "float.weights.h5")
        warm, fine = previous["history"]["head"], previous["history"]["fine_tuning"]
    else:
        model = build_model(len(labels))
        # Flattened functional graph allows TFMOT to annotate the MobileNet layers.
        for layer in model.layers[:-1]:
            layer.trainable = False
        compile_model(model, 0.002)
        warm = fit_best(model, train, val, a.epochs, output / "warm.weights.h5")
        for layer in model.layers[-35:]:
            if not isinstance(layer, tf.keras.layers.BatchNormalization):
                layer.trainable = True
        compile_model(model, 0.0001)
        fine = fit_best(model, train, val, a.fine_epochs, output / "float.weights.h5")
        model.save(str(output / "mobilenet_float.keras"))
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    float_blob = converter.convert()
    (output / "mobilenet_float.tflite").write_bytes(float_blob)

    # Fake quantization is inserted into the graph BEFORE further training.
    # QAT must update quantizer state throughout the backbone, including layers
    # frozen for float transfer learning. Do not carry those freezes into QAT.
    for layer in model.layers:
        layer.trainable = not isinstance(layer, tf.keras.layers.BatchNormalization)
    qat = tfmot.quantization.keras.quantize_model(model)
    # Keep pretrained BatchNorm statistics in inference mode, while the enclosing
    # quantization wrappers remain trainable so their ranges can update.
    for layer in qat.layers:
        inner = getattr(layer, "layer", layer)
        if isinstance(inner, tf.keras.layers.BatchNormalization):
            layer.trainable = True
            inner.trainable = False
    qat_wrapper_count = sum("QuantizeWrapper" in type(layer).__name__ for layer in qat.layers)
    if not qat_wrapper_count:
        raise RuntimeError("QAT graph has no quantization wrappers")
    compile_model(qat, 0.00005)
    if a.export_only:
        # Reconstruct QAT graph + load HDF5 weights. TFMOT .keras deserialization
        # can duplicate QuantizeLayer variables in the legacy Keras runtime.
        qat.load_weights(output / "qat.weights.h5")
        qat_history = previous["history"]["qat"]
    else:
        qat_history = fit_best(qat, train, val, a.qat_epochs, output / "qat.weights.h5")
    training_state = {"history": {"head": warm, "fine_tuning": fine, "qat": qat_history},
        "gpu_devices": [tf.config.experimental.get_device_details(g) for g in gpus],
        "float_training_gpu_devices": previous.get("float_training_gpu_devices", previous["gpu_devices"]) if previous else [tf.config.experimental.get_device_details(g) for g in gpus],
        "qat_training_device": previous.get("qat_training_device", "GPU") if a.export_only else ("GPU" if gpus else "CPU"),
        "tensorflow": tf.__version__, "seed": SEED}
    state_path.write_text(json.dumps(training_state, indent=2, default=str))
    # Standard QAT conversion: retain the learned fake-quant ranges.
    converter = tf.lite.TFLiteConverter.from_keras_model(qat)
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    # Images are class-sorted. Taking the first N would calibrate only one class.
    representative_ids = np.random.default_rng(SEED).choice(len(xt), min(200, len(xt)), replace=False)
    if len(set(yt[representative_ids].tolist())) != len(labels):
        raise ValueError("Representative dataset must cover every class")
    converter.representative_dataset = lambda: ([xt[i:i+1]] for i in representative_ids)
    converter.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
    converter.inference_input_type = tf.int8
    converter.inference_output_type = tf.int8
    quant_blob = converter.convert()
    keras_qat_val = float(qat.evaluate(val, verbose=0)[1])
    float_val = float(accuracy_score(yv, np.argmax(model.predict(xv, batch_size=a.batch, verbose=0), axis=1)))
    quant_val, _, _ = tflite_evaluate(quant_blob, xv, yv, labels)
    if keras_qat_val - quant_val["test_accuracy"] > 0.05 or float_val - quant_val["test_accuracy"] > 0.10:
        raise RuntimeError(f"Export quality gate failed: float validation={float_val:.4f}, Keras QAT validation={keras_qat_val:.4f}, integer validation={quant_val['test_accuracy']:.4f}")
    (output / "agriguard_int8.tflite").write_bytes(quant_blob)

    # No tuning on test results; evaluate both final exported artifacts once.
    x, y, paths = load_split(root, "test", labels)
    if len(y) != sum(r["split"] == "test" for r in manifest["records"]):
        raise ValueError("Loaded test count differs from manifest")
    float_metrics, _, _ = tflite_evaluate(float_blob, x, y, labels)
    quant_metrics, contract, quant_scores = tflite_evaluate(quant_blob, x, y, labels)
    if contract["input"]["dtype"] != "int8" or contract["output"]["dtype"] != "int8":
        raise RuntimeError("Expected integer input and output")
    if quant_metrics["floating_tensor_count"]:
        raise RuntimeError("INT8 model unexpectedly contains floating-point tensors")
    metadata = {"schema_version": 1, "architecture": "MobileNetV1 alpha=0.25", "crop": "Tomato", "input_size": SIZE,
                "normalization": "rgb / 127.5 - 1.0", "resize": "bilinear", "color_order": "RGB",
                "labels": [{"id": label, "name": DISPLAY[label]} for label in labels],
                "tensor_contract": contract, "model_sha256": quant_metrics["sha256"],
                "training": "ImageNet transfer learning, fine-tuning, then genuine fake-quantization-aware fine-tuning",
                "export": "Direct TFMOT QAT graph conversion with representative training images and full-integer INT8 input/output",
                "decision_rule": {"min_score": 0.70, "min_margin": 0.15, "validated": False},
                "limitation": "Research prototype. Controlled-background tomato leaves only. Scores are uncalibrated and cannot confirm a diagnosis. No validated unknown-image detector.",
                "dataset_source": manifest["source"], "dataset_commit": manifest["source_commit"]}
    (output / "model_metadata.json").write_text(json.dumps(metadata, indent=2))
    (output / "labels.txt").write_text("\n".join(labels) + "\n")
    metrics = {"tensorflow": tf.__version__, "gpu_devices": [tf.config.experimental.get_device_details(g) for g in gpus],
               "float_training_gpu_devices": previous.get("float_training_gpu_devices", previous["gpu_devices"]) if previous else [tf.config.experimental.get_device_details(g) for g in gpus],
               "qat_training_device": previous.get("qat_training_device", "GPU") if a.export_only else ("GPU" if gpus else "CPU"),
               "seed": SEED, "qat_wrapper_count": qat_wrapper_count,
               "export_validation": {"float_accuracy": float_val, "keras_qat_accuracy": keras_qat_val, "int8_accuracy": quant_val["test_accuracy"], "gate_passed": True},
               "counts": {"train": len(yt), "validation": len(yv), "test": len(y)},
               "float": float_metrics, "qat_int8": quant_metrics,
               "history": {"head": warm, "fine_tuning": fine, "qat": qat_history},
               "limitation": metadata["limitation"]}
    (output / "metrics.json").write_text(json.dumps(metrics, indent=2, default=str))
    # Golden photograph for mobile parity checks, with actual exported-model scores.
    sample_index = next(i for i, t in enumerate(y) if labels[t] == "tomato_early_blight")
    with Image.open(paths[sample_index]) as sample_image:
        ImageOps.exif_transpose(sample_image).convert("RGB").save(output / "verification_leaf.png")
    fixture_source = next(r for r in manifest["records"] if r["relative_path"] == str(Path(paths[sample_index]).relative_to(root)).replace("\\", "/"))
    input_scale, input_zero = contract["input"]["scale"], contract["input"]["zero_point"]
    fixture_tensor = np.clip(np.rint(x[sample_index] / input_scale + input_zero), -128, 127).astype(np.int8)
    (output / "verification.json").write_text(json.dumps({"true_label": labels[y[sample_index]], "scores": quant_scores[sample_index], "predicted_label": labels[int(np.argmax(quant_scores[sample_index]))], "quantized_input_sha256": hashlib.sha256(fixture_tensor.tobytes()).hexdigest(), "source_url": fixture_source["source_url"], "license": "CC-BY-SA-3.0", "modification": "JPEG decoded to RGB PNG; no manual relabelling"}, indent=2))
    print(json.dumps({"float": float_metrics["test_accuracy"], "qat": quant_metrics["test_accuracy"], "int8_bytes": len(quant_blob)}, indent=2), flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--data", default="edge/data")
    p.add_argument("--output", default="edge/artifacts")
    p.add_argument("--epochs", type=int, default=6)
    p.add_argument("--fine-epochs", type=int, default=4)
    p.add_argument("--qat-epochs", type=int, default=8)
    p.add_argument("--batch", type=int, default=24)
    p.add_argument("--require-gpu", action="store_true")
    p.add_argument("--export-only", action="store_true", help="Re-export existing float model and QAT HDF5 weights without retraining")
    p.add_argument("--resume-qat", action="store_true", help="Reuse existing float checkpoint and repeat QAT in this runtime")
    run(p.parse_args())
