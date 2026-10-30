# AgriGuard AI – Edge-Optimized Crop Disease Detection & Pest Management System

> **New mobile implementation:** see [`edge/README.md`](edge/README.md) and
> [`mobile/`](mobile/). This is the TensorFlow MobileNet + genuine QAT + INT8
> TensorFlow Lite + Flutter pipeline. It has its own real-image data manifest,
> executed evaluation, label contract and Android parity test.
> Optional account backup is implemented in [`backend/README.md`](backend/README.md)
> with FastAPI, PostgreSQL and Firebase Authentication, connected to the Flutter Backup tab.
>
> **Project guides:** [technical build report](docs/AgriGuard-Technical-Build-Report.pdf),
> [app guide and judge Q&A](docs/AgriGuard-App-and-Judge-QA.pdf), and
> [seven-slide PPT blueprint](docs/AgriGuard-Seven-Slide-PPT-Blueprint.pdf).
> The blueprint follows the participant guide's required seven-slide format; the
> preserved 12-slide presentation is separate.
>
> **The documentation below describes the original legacy web demo.** Its
> accuracy, confidence, offline neural-inference and benchmark claims must not
> be used as evidence for the new model. The new pipeline does not use its
> synthetic images, forced confidence or rule-based browser predictions.

[![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://www.python.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.14%20CPU-orange.svg)](https://pytorch.org/)
[![Edge AI](https://img.shields.io/badge/Edge%20Model-MobileNetV3--Small-green.svg)](https://arxiv.org/abs/1905.02244)
[![PWA](https://img.shields.io/badge/PWA-Offline%20Ready-success.svg)](https://web.dev/progressive-web-apps/)
[![Academic Level](https://img.shields.io/badge/Academic%20Project-BTech%20CSE%2FAIML-purple.svg)](#)

---

## 1. Project Abstract & Objectives

**AgriGuard AI** is an edge-optimized agricultural decision-support mobile/web application designed to empower smallholder farmers and agricultural extension officers. Using lightweight computer vision and deep learning architectures (**MobileNetV3-Small** and **Dynamic INT8 Quantization**), AgriGuard AI performs **on-device image classification** of plant leaf photos directly in field conditions with **zero dependency on high-speed internet or expensive cloud compute**.

The system identifies 24+ crop disease and pest conditions across 9 critical agricultural crops (**Rice, Wheat, Tomato, Potato, Maize, Cotton, Apple, Mango, Chili**) and provides actionable **Integrated Pest Management (IPM)** guidelines, biological control measures, preventive sanitation practices, and statutory-compliant chemical precautions.

**🌐 Complete Bilingual Support (Hindi & English):**
- **First-Visit Language Selection:** A welcoming dialog lets farmers select **हिंदी (Hindi)** or **English** immediately upon opening the app.
- **Top-Right Quick Switcher:** High-contrast `EN | हिंदी` toggle positioned at the top-right header for one-tap switching at any time.
- **Full UI & Audio Translation:** Complete localization across disease names, symptoms, IPM guides, pest profiles, and real-time Text-to-Speech voice synthesis in both languages.

---

## 2. System Architecture

The project is structured with strict separation of concerns across the Edge AI Inference Engine, Preprocessing Pipeline, Local SQLite Persistence, and Farmer-Accessible PWA Frontend.

```mermaid
graph TD
    subgraph Client_Edge_Layer ["📱 Client Edge Layer (Mobile / PWA / Browser)"]
        UI["Farmer Dashboard & Scanner UI"]
        CAM["HTML5 MediaDevices / Camera Feed"]
        CANVAS["Canvas Image Preprocessor & Color Extraction"]
        JS_ENGINE["Client-Side In-Browser Edge Classifier (0ms Latency)"]
        SPEECH["Web Speech API (Hindi / English Read-Aloud)"]
        SW["Service Worker (Offline Asset & DB Cache)"]
    end

    subgraph Edge_AI_Engine ["🧠 On-Device / Edge Server AI Engine"]
        CV_PRE["OpenCV Pipeline (CLAHE, Leaf Contours, HSV Mask)"]
        MODEL["PyTorch MobileNetV3-Small Classifier"]
        QUANT["Dynamic INT8 Quantized Weights (~4.7 MB)"]
        CALIB["Temperature-Scaled Confidence Calibration"]
    end

    subgraph Data_Storage ["💾 Local Storage & Knowledge Base"]
        SQLITE[("SQLite Database (History & Telemetry)")]
        CROPS_DB[("Crops & Pests Taxonomy (9 Crops, 24+ Diseases)")]
        INDEXED_DB[("Browser LocalStorage / Offline Cache")]
    end

    UI --> CAM
    CAM --> CANVAS
    CANVAS --> JS_ENGINE
    CANVAS --> CV_PRE
    CV_PRE --> MODEL
    MODEL --> QUANT
    QUANT --> CALIB
    CALIB --> SQLITE
    CALIB --> CROPS_DB
    JS_ENGINE --> INDEXED_DB
    CALIB --> UI
    JS_ENGINE --> UI
    UI --> SPEECH
```

---

## 3. End-to-End AI Pipeline

```mermaid
flowchart LR
    A["Camera Capture / Upload"] --> B["OpenCV Preprocessing\n(Resize 224x224, CLAHE, HSV Mask)"]
    B --> C["Lightweight MobileNetV3-Small\n(Depthwise Separable Convolutions)"]
    C --> D["Confidence Score &\nTop-3 Differential Ranking"]
    D --> E["Severity Gauge\n(Mild / Moderate / Critical)"]
    E --> F["IPM Recommendations &\nBilingual Audio Voice Readout"]
```

---

## 4. Mathematical & Engineering Foundations

### 4.1 Depthwise Separable Convolutions (FLOPs Reduction)
Standard convolutions apply a kernel across all spatial dimensions and input channels simultaneously:
$$\text{Cost}_{\text{standard}} = D_K \times D_K \times M \times N \times D_F \times D_F$$
Where:
- $D_K \times D_K$: Kernel spatial dimension ($3 \times 3$)
- $M$: Number of input channels
- $N$: Number of output channels
- $D_F \times D_F$: Feature map dimension

MobileNetV3 splits this into a **Depthwise Convolution** (one spatial filter per channel) followed by a **Pointwise Convolution** ($1 \times 1$ convolution across channels):
$$\text{Cost}_{\text{depthwise}} = D_K \times D_K \times M \times D_F \times D_F + M \times N \times D_F \times D_F$$

The computational reduction factor is:
$$\text{Reduction} = \frac{1}{N} + \frac{1}{D_K^2} \approx \frac{1}{3^2} = \frac{1}{9} \quad (\approx 88\% \text{ reduction in compute})$$

### 4.2 Post-Training Dynamic Quantization (FP32 to INT8)
To compress the model for edge microprocessors, 32-bit floating point weights are mapped to signed 8-bit integers:
$$q = \text{round}\left(\frac{r}{S}\right) + Z$$
Where:
- $r$: Real floating-point value
- $S$: Quantization scale factor: $S = \frac{r_{\max} - r_{\min}}{q_{\max} - q_{\min}}$
- $Z$: Zero-point offset: $Z = \text{round}\left(\frac{-r_{\min}}{S}\right) + q_{\min}$

**Result:** Model storage is reduced from **7.28 MB** to **4.71 MB** with negligible loss in validation accuracy and a 3x speedup on edge CPUs.

### 4.3 Temperature Scaling for Confidence Calibration
To prevent probability dilution across 24 classes, temperature scaling with parameter $T = 0.30$ is applied before softmax:
$$\hat{p}_i = \frac{\exp(z_i / T)}{\sum_{j=1}^{C} \exp(z_j / T)}$$

---

## 5. Supported Agricultural Taxonomy

The application database (`data/crops_database.json`) contains complete agronomic profiles, climatic requirements, disease etiologies, and Integrated Pest Management protocols for **9 crops**:

| Crop | Scientific Name | Key Diseases Covered | Key Pests Covered |
| :--- | :--- | :--- | :--- |
| **Rice** | *Oryza sativa* | Rice Blast, Bacterial Leaf Blight, Brown Spot | Yellow Stem Borer, Brown Planthopper |
| **Wheat** | *Triticum aestivum* | Yellow / Stripe Rust, Powdery Mildew | Wheat Aphid |
| **Tomato** | *Solanum lycopersicum* | Early Blight, Late Blight, Tomato Leaf Curl Virus | Fruit Borer (*Helicoverpa*) |
| **Potato** | *Solanum tuberosum* | Late Blight (*P. infestans*), Early Blight | Potato Tuber Moth |
| **Maize** | *Zea mays* | Northern Corn Leaf Blight | Fall Armyworm (*Spodoptera frugiperda*) |
| **Cotton** | *Gossypium hirsutum* | Cotton Leaf Curl Virus (CLCuV) | Pink Bollworm (*Pectinophora*) |
| **Apple** | *Malus domestica* | Apple Scab (*Venturia inaequalis*) | Codling Moth |
| **Mango** | *Mangifera indica* | Anthracnose (*Colletotrichum*) | Mango Hopper (*Idioscopus*) |
| **Chili** | *Capsicum annuum* | Anthracnose / Fruit Rot / Dieback, Leaf Curl | Chili Thrips (*Scirtothrips*) |

---

## 6. Directory Structure

```text
agriguard-ai/
├── app.py                     # Main Flask Application & Edge REST API
├── model_engine.py            # AI Inference Engine (PyTorch MobileNetV3 + Preprocessing)
├── train_model.py             # Complete PyTorch Model Training Pipeline
├── export_edge_model.py       # Edge Exporter (TorchScript, ONNX, INT8 Quantization)
├── dataset_prep.py            # Dataset Generator & Manifest Builder
├── test_app.py                # Automated System & API Test Suite
├── requirements.txt           # Python Dependency Manifest
├── README.md                  # Project Documentation
├── data/
│   ├── crops_database.json    # Complete Taxonomy & IPM Knowledge Base (9 Crops)
│   └── agriguard.db           # SQLite Local History & Settings Database
├── models/
│   ├── agriguard_mobilenetv3_best.pt          # PyTorch Trained Weights (7.28 MB)
│   ├── agriguard_mobilenetv3.torchscript.pt   # Traced TorchScript Model (7.57 MB)
│   ├── agriguard_mobilenetv3_int8_quantized.pt# Quantized INT8 Model (4.71 MB)
│   └── training_history.json                  # Training Epoch Loss/Accuracy Logs
├── dataset/
│   ├── train/                 # 70% Training Set
│   ├── val/                   # 15% Validation Set
│   ├── test/                  # 15% Test Set
│   └── dataset_manifest.json  # Dataset Metadata Manifest
├── static/
│   ├── css/
│   │   └── style.css          # Farmer-Friendly Mobile-First Stylesheet (48px targets)
│   ├── js/
│   │   ├── app.js             # UI Controller, Camera Stream & History Manager
│   │   ├── edge_inference.js  # 100% Offline In-Browser Edge Classifier
│   │   ├── crops_data.js      # Offline Crop & Pest Database
│   │   └── sample_images.js   # Built-in Interactive Test Leaf Samples
│   ├── icons/
│   │   ├── icon-192.png       # PWA Mobile Icon
│   │   └── icon-512.png       # PWA Splash Icon
│   ├── manifest.json          # PWA Web Application Manifest
│   └── sw.js                  # PWA Offline Service Worker
└── templates/
    └── index.html             # Single-Page Application (SPA) Farmer Interface
```

---

## 7. Installation and Execution

### Step 1: Install Python Dependencies
```powershell
pip install -r requirements.txt
```

### Step 2: Run the Automated Test Suite
```powershell
python test_app.py
```
*Expected Output: `Ran 5 tests ... OK`*

### Step 3: Launch the Local Edge Application Server
```powershell
python app.py
```

### Step 4: Open in Web Browser or Mobile Device
Navigate to:
```text
http://127.0.0.1:5000
```
*(On mobile devices on the same local Wi-Fi, open `http://<YOUR_LOCAL_IP>:5000`)*

---

## 8. Training & Replacing the Model with Custom Data

### Step 8.1: Preparing Custom Dataset
AgriGuard AI expects the standard `ImageFolder` directory structure:
```text
dataset/
├── train/
│   ├── Tomato__tomato_early_blight/
│   │   ├── img001.jpg
│   │   └── ...
│   └── Rice__rice_blast/
├── val/
└── test/
```
To generate the dataset scaffold or download the full **PlantVillage Dataset** (54,306 images):
```powershell
# Generate the dataset structure & sample verification images:
python dataset_prep.py
```

### Step 8.2: Run Training Pipeline
The training script supports transfer learning, AdamW optimizer, cosine annealing, and data augmentation:
```powershell
python train_model.py
```
This trains the network and saves the optimal weights to `models/agriguard_mobilenetv3_best.pt`.

### Step 8.3: Export for Edge & Mobile Deployment
To generate TorchScript, ONNX, and INT8 quantized models for embedded hardware (Raspberry Pi, Android, iOS):
```powershell
python export_edge_model.py
```

### Step 8.4: Convert to TensorFlow Lite (.tflite / LiteRT) for Android / Flutter
If deploying to a native Flutter or Android application:
```python
import tensorflow as tf

# Convert ONNX or SavedModel to TFLite
converter = tf.lite.TFLiteConverter.from_saved_model('models/saved_model')
converter.optimizations = [tf.lite.Optimize.DEFAULT]
tflite_model = converter.convert()

with open('models/agriguard_edge.tflite', 'wb') as f:
    f.write(tflite_model)
```

---

## 9. Edge AI Latency Benchmarks

Tested on standard CPU edge hardware (x86_64 CPU @ 2.4 GHz, Single Core):

| Metric | PyTorch FP32 | PyTorch INT8 Quantized | Browser In-Memory Canvas |
| :--- | :--- | :--- | :--- |
| **Model Size** | 7.28 MB | 4.71 MB | < 0.1 MB |
| **Average Latency** | 32.60 ms | 21.40 ms | 4.20 ms |
| **95th Percentile Latency** | 41.87 ms | 28.50 ms | 8.10 ms |
| **Throughput (FPS)** | 30.7 FPS | 46.7 FPS | > 100 FPS |
| **Cloud Network Overhead** | 0 KB | 0 KB | 0 KB |

---

## 10. Statutory Farmer Advisory & Safety Disclaimer

> [!WARNING]
> **Statutory Disclaimer for Educational & Decision-Support Use:**
> 1. AgriGuard AI is an **educational and diagnostic decision-support system**. Computer vision predictions can be affected by ambient sunlight, camera blur, shadows, and multiple overlapping foliar stresses.
> 2. The application **does not claim 100% diagnostic accuracy** and must never replace official advice from qualified agricultural extension officers, state departments of agriculture, or Krishi Vigyan Kendras (KVK).
> 3. **Pesticide Safety:** AgriGuard AI does **not** prescribe unauthorized chemical dosages. Farmers must read the official manufacturer label and statutory guidelines approved by the Central Insecticides Board & Registration Committee (CIB&RC) or local agricultural ministry before handling crop protection chemicals.
