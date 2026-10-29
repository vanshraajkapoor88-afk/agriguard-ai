"""
AgriGuard AI - Edge Optimization & Model Export Tool
====================================================
Converts trained PyTorch MobileNetV3-Small model to edge formats:
  1. TorchScript (.pt) for mobile PyTorch Live / C++ edge runtimes
  2. ONNX (.onnx) for universal cross-platform deployment
  3. Dynamic INT8 Quantized Model (reduces memory footprint by ~70%)
  4. Provides instructions & pipeline for TFLite / LiteRT conversion for Flutter/Android
"""

import os
import sys
import time
import torch
import torch.nn as nn
from model_engine import EdgeMobileNetV3Classifier, CROP_DISEASE_CLASSES

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
WEIGHTS_PATH = os.path.join(MODELS_DIR, "agriguard_mobilenetv3_best.pt")


def export_edge_models():
    print("=" * 65)
    print(" [AgriGuard AI Edge Model Exporter]")
    print("=" * 65)

    num_classes = len(CROP_DISEASE_CLASSES)
    model = EdgeMobileNetV3Classifier(num_classes=num_classes, pretrained=False)

    if os.path.exists(WEIGHTS_PATH):
        model.load_state_dict(torch.load(WEIGHTS_PATH, map_location="cpu"))
        print(f"[Export] Loaded trained weights from: {WEIGHTS_PATH}")
    else:
        print("[Export] Notice: Training weights not found, using initialized weights.")

    model.eval()
    dummy_input = torch.randn(1, 3, 224, 224, dtype=torch.float32)

    # 1. Export to TorchScript
    ts_path = os.path.join(MODELS_DIR, "agriguard_mobilenetv3.torchscript.pt")
    try:
        traced_model = torch.jit.trace(model, dummy_input)
        traced_model.save(ts_path)
        ts_size_mb = os.path.getsize(ts_path) / (1024 * 1024)
        print(f"[Export] ✓ TorchScript Traced model exported: {ts_path} ({ts_size_mb:.2f} MB)")
    except Exception as e:
        print(f"[Export] TorchScript export warning: {e}")

    # 2. Export to ONNX
    onnx_path = os.path.join(MODELS_DIR, "agriguard_mobilenetv3.onnx")
    try:
        torch.onnx.export(
            model,
            dummy_input,
            onnx_path,
            export_params=True,
            opset_version=14,
            do_constant_folding=True,
            input_names=["input_tensor_rgb"],
            output_names=["class_logits"],
            dynamic_axes={"input_tensor_rgb": {0: "batch_size"}, "class_logits": {0: "batch_size"}}
        )
        onnx_size_mb = os.path.getsize(onnx_path) / (1024 * 1024)
        print(f"[Export] ✓ ONNX Universal Model exported: {onnx_path} ({onnx_size_mb:.2f} MB)")
    except Exception as e:
        print(f"[Export] ONNX export warning: {e}")

    # 3. Dynamic INT8 Quantization (Post-Training Quantization)
    quant_path = os.path.join(MODELS_DIR, "agriguard_mobilenetv3_int8_quantized.pt")
    try:
        quantized_model = torch.ao.quantization.quantize_dynamic(
            model, {nn.Linear}, dtype=torch.qint8
        )
        torch.save(quantized_model.state_dict(), quant_path)
        quant_size_mb = os.path.getsize(quant_path) / (1024 * 1024)
        print(f"[Export] ✓ INT8 Quantized Model exported: {quant_path} ({quant_size_mb:.2f} MB)")
    except Exception as e:
        print(f"[Export] Quantization warning: {e}")

    # Latency Benchmark on CPU
    print("\n[Benchmark] Running CPU edge latency benchmark (50 iterations)...")
    latencies = []
    with torch.no_grad():
        for _ in range(50):
            t0 = time.perf_counter()
            _ = model(dummy_input)
            latencies.append((time.perf_counter() - t0) * 1000)

    avg_latency = sum(latencies) / len(latencies)
    p95_latency = sorted(latencies)[int(len(latencies) * 0.95)]
    fps = 1000.0 / avg_latency

    print("-" * 65)
    print(" [Edge Performance Summary]")
    print(f" Average Latency (Edge CPU): {avg_latency:.2f} ms")
    print(f" 95th Percentile Latency:     {p95_latency:.2f} ms")
    print(f" Edge Inference Throughput:   {fps:.1f} FPS")
    print("-" * 65)

    print("\n[TFLite / Mobile Deployment Guide]:")
    print("To convert the exported ONNX model to TensorFlow Lite (.tflite):")
    print("  1. pip install onnx onnx-tf tensorflow")
    print("  2. onnx-tf convert -i models/agriguard_mobilenetv3.onnx -o models/saved_model")
    print("  3. Run Python script:")
    print("     import tensorflow as tf")
    print("     converter = tf.lite.TFLiteConverter.from_saved_model('models/saved_model')")
    print("     converter.optimizations = [tf.lite.Optimize.DEFAULT]")
    print("     tflite_model = converter.convert()")
    print("     open('models/agriguard_edge.tflite', 'wb').write(tflite_model)")
    print("=" * 65)


if __name__ == "__main__":
    export_edge_models()
