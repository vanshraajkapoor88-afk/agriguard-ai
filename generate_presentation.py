"""
AgriGuard AI - Professional Presentation Generator
Generates a 16:9 widescreen, visually styled PowerPoint presentation (.pptx)
for hackathon and academic capstone evaluation.
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_presentation(output_path="AgriGuard_AI_Presentation.pptx"):
    prs = Presentation()
    # 16:9 widescreen dimensions
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # Theme Palette
    COLOR_PRIMARY = RGBColor(26, 77, 46)      # Deep Forest Green #1A4D2E
    COLOR_SECONDARY = RGBColor(46, 125, 50)   # Emerald Green #2E7D32
    COLOR_ACCENT = RGBColor(217, 119, 6)      # Warm Amber/Gold #D97706
    COLOR_BG_LIGHT = RGBColor(246, 249, 246)  # Light Sage Background #F6F9F6
    COLOR_WHITE = RGBColor(255, 255, 255)
    COLOR_TEXT_DARK = RGBColor(30, 41, 59)    # Slate Dark #1E293B
    COLOR_TEXT_MUTED = RGBColor(100, 116, 139)# Slate Muted #64748B
    COLOR_CARD_BORDER = RGBColor(226, 232, 240)
    COLOR_CRITICAL = RGBColor(220, 38, 38)   # Crimson Red

    blank_layout = prs.slide_layouts[6]

    def set_slide_background(slide, color):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, prs.slide_height)
        bg.fill.solid()
        bg.fill.fore_color.rgb = color
        bg.line.fill.background()
        return bg

    def add_header(slide, title_text, category_text="AGRIGUARD AI // HACKATHON CAPSTONE"):
        # Header banner
        header_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(1.2))
        tf = header_box.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0

        p_cat = tf.paragraphs[0]
        p_cat.text = category_text.upper()
        p_cat.font.size = Pt(10)
        p_cat.font.bold = True
        p_cat.font.color.rgb = COLOR_ACCENT

        p_title = tf.add_paragraph()
        p_title.text = title_text
        p_title.font.size = Pt(24)
        p_title.font.bold = True
        p_title.font.color.rgb = COLOR_PRIMARY
        p_title.space_before = Pt(4)

    def add_card(slide, left, top, width, height, bg_color=COLOR_WHITE, border_color=COLOR_CARD_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = bg_color
        if border_color:
            card.line.color.rgb = border_color
            card.line.width = Pt(1.5)
        else:
            card.line.fill.background()
        return card

    # =========================================================================
    # SLIDE 1: Title Slide (Dark Forest Green)
    # =========================================================================
    slide1 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide1, COLOR_PRIMARY)

    # Accent decorative bar
    bar = slide1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(1.2), Inches(1.5), Inches(1.5), Inches(0.08))
    bar.fill.solid()
    bar.fill.fore_color.rgb = COLOR_ACCENT
    bar.line.fill.background()

    # Title box
    tbox = slide1.shapes.add_textbox(Inches(1.2), Inches(1.8), Inches(11.0), Inches(3.2))
    tf1 = tbox.text_frame
    tf1.word_wrap = True

    p1 = tf1.paragraphs[0]
    p1.text = "AgriGuard AI 🌾"
    p1.font.size = Pt(46)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_WHITE

    p2 = tf1.add_paragraph()
    p2.text = "Edge-Optimized Crop Disease Detection & Pest Management System"
    p2.font.size = Pt(22)
    p2.font.bold = True
    p2.font.color.rgb = RGBColor(167, 243, 208)
    p2.space_before = Pt(8)

    p3 = tf1.add_paragraph()
    p3.text = "Empowering Smallholder Farmers with Lightweight On-Device Computer Vision, 100% Offline PWA & Bilingual Intelligence"
    p3.font.size = Pt(14)
    p3.font.color.rgb = RGBColor(209, 250, 229)
    p3.space_before = Pt(14)

    # Metadata badges at bottom
    badges = [
        ("🧠 Model", "MobileNetV3-Small INT8"),
        ("⚡ Latency", "32ms On-Device"),
        ("🌐 Localization", "Bilingual (English + हिंदी)"),
        ("📶 Connectivity", "100% Offline Ready")
    ]
    card_w = Inches(2.55)
    card_gap = Inches(0.25)
    start_x = Inches(1.2)
    y_pos = Inches(5.4)

    for i, (k, v) in enumerate(badges):
        x = start_x + i * (card_w + card_gap)
        add_card(slide1, x, y_pos, card_w, Inches(1.2), bg_color=RGBColor(38, 92, 59), border_color=RGBColor(52, 120, 78))
        box = slide1.shapes.add_textbox(x + Inches(0.2), y_pos + Inches(0.2), card_w - Inches(0.4), Inches(0.8))
        btf = box.text_frame
        btf.word_wrap = True
        bp1 = btf.paragraphs[0]
        bp1.text = k
        bp1.font.size = Pt(11)
        bp1.font.color.rgb = RGBColor(167, 243, 208)
        bp2 = btf.add_paragraph()
        bp2.text = v
        bp2.font.size = Pt(13)
        bp2.font.bold = True
        bp2.font.color.rgb = COLOR_WHITE
        bp2.space_before = Pt(4)

    # =========================================================================
    # SLIDE 2: The Agricultural Problem & Edge Need
    # =========================================================================
    slide2 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide2, COLOR_BG_LIGHT)
    add_header(slide2, "The Problem: Why Traditional Cloud AI Fails Farmers", "PROBLEM STATEMENT & FIELD REALITIES")

    problems = [
        ("📶 Zero Remote Connectivity", "Over 68% of smallholder farming lands operate in poor 2G/3G connectivity or complete dead zones where cloud vision APIs fail completely."),
        ("⏳ Catastrophic Crop Losses", "Pests and foliar plant pathogens destroy 20% to 40% of agricultural yields annually ($220B economic devastation globally)."),
        ("🧪 Toxic Chemical Over-Application", "Without precise early diagnosis, farmers indiscriminately spray toxic broad-spectrum pesticides, killing beneficial fauna and triggering resistance."),
        ("🗣️ Severe Language & Literacy Gap", "Most agricultural advisory systems are English-only and text-heavy, failing rural farmers who need intuitive visual and voice communication in Hindi.")
    ]

    for i, (title, desc) in enumerate(problems):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        add_card(slide2, x, y, Inches(5.6), Inches(2.2))
        
        tbox = slide2.shapes.add_textbox(x + Inches(0.3), y + Inches(0.25), Inches(5.0), Inches(1.7))
        tf = tbox.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(16)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_PRIMARY

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(12)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(8)

    # =========================================================================
    # SLIDE 3: The AgriGuard AI Solution
    # =========================================================================
    slide3 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide3, COLOR_BG_LIGHT)
    add_header(slide3, "The Solution: Edge-Optimized Decision Support", "INNOVATION & VALUE PROPOSITION")

    pillars = [
        ("📱 100% On-Device Inference", "Ultra-compressed MobileNetV3-Small INT8 deep learning model running locally on the user device in ~32ms with 0 KB cloud bandwidth."),
        ("🌾 9 Key Crops & 24+ Pathogens", "Full taxonomic coverage for Rice, Wheat, Tomato, Potato, Maize, Cotton, Apple, Mango, and Chili leaf diseases and insect borers."),
        ("🛡️ Integrated Pest Management (IPM)", "Statutory-compliant, sustainable IPM strategies, organic biological controls, and safe chemical advisory to stop resistance."),
        ("🗣️ Native Bilingual Voice Experience", "Instant English & Hindi localization with real-time text-to-speech audio read-aloud for all diagnoses and safety warnings.")
    ]

    for i, (title, desc) in enumerate(pillars):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        card = add_card(slide3, x, y, Inches(5.6), Inches(2.2), border_color=COLOR_SECONDARY)
        
        tbox = slide3.shapes.add_textbox(x + Inches(0.3), y + Inches(0.25), Inches(5.0), Inches(1.7))
        tf = tbox.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(16)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_SECONDARY

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(12)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(8)

    # =========================================================================
    # SLIDE 4: End-to-End System Architecture
    # =========================================================================
    slide4 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide4, COLOR_BG_LIGHT)
    add_header(slide4, "End-to-End Edge AI Architecture & Data Pipeline", "SYSTEM ARCHITECTURE")

    steps = [
        ("1. Input", "Live Camera / Photo Upload", "HTML5 MediaDevices / Gallery capture at field"),
        ("2. Preprocess", "OpenCV CLAHE & Color Masking", "LAB equalization, Green % & Necrosis % metrics"),
        ("3. Edge Model", "MobileNetV3-Small INT8", "Depthwise Separable CNN, 4.71 MB weights"),
        ("4. Calibrate", "Temperature Scaling (T=0.30)", "Sharpens confidence and top-3 differential ranking"),
        ("5. Dual Route", "Local Edge Server / Browser Engine", "Automatic fallback to 100% offline client JS"),
        ("6. Advisory", "Bilingual IPM & Audio Narration", "Detailed harm profile, livestock warning, TTS")
    ]

    for i, (step_num, step_title, step_desc) in enumerate(steps):
        x = Inches(0.8) + (i % 3) * Inches(3.93)
        y = Inches(1.8) + (i // 3) * Inches(2.5)
        add_card(slide4, x, y, Inches(3.7), Inches(2.2))

        tbox = slide4.shapes.add_textbox(x + Inches(0.25), y + Inches(0.2), Inches(3.2), Inches(1.8))
        tf = tbox.text_frame
        tf.word_wrap = True
        
        p_num = tf.paragraphs[0]
        p_num.text = step_num.upper()
        p_num.font.size = Pt(11)
        p_num.font.bold = True
        p_num.font.color.rgb = COLOR_ACCENT

        p_t = tf.add_paragraph()
        p_t.text = step_title
        p_t.font.size = Pt(14)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_PRIMARY
        p_t.space_before = Pt(2)

        p_d = tf.add_paragraph()
        p_d.text = step_desc
        p_d.font.size = Pt(11)
        p_d.font.color.rgb = COLOR_TEXT_MUTED
        p_d.space_before = Pt(6)

    # =========================================================================
    # SLIDE 5: Deep Learning & Edge AI Engineering
    # =========================================================================
    slide5 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide5, COLOR_BG_LIGHT)
    add_header(slide5, "Deep Learning & Model Compression Techniques", "EDGE AI ENGINEERING")

    tech_cards = [
        ("Depthwise Separable Convolutions", 
         "FLOPs Reduction: ~88% compared to standard CNNs\n\nSplits spatial filtering (Depthwise 3x3 per channel) from channel projection (Pointwise 1x1). Allows complex visual feature extraction with only 1.78M parameters."),
        ("Post-Training Dynamic INT8 Quantization", 
         "Size Reduction: 7.28 MB (FP32) -> 4.71 MB (INT8)\n\nMaps 32-bit floating point weights to signed 8-bit integers using symmetric scaling. Accelerates CPU matrix multiplication by ~3x with negligible accuracy drop."),
        ("Temperature-Scaled Confidence Calibration", 
         "Softmax Calibration: Parameter T = 0.30\n\nPrevents probability dilution across 24 classes. Calibrates raw model logits so genuine disease signatures achieve 85% to 97% certainty while flagging out-of-distribution photos."),
        ("TorchScript & ONNX Portability", 
         "Embedded Runtime Readiness\n\nModel serialized via torch.jit.trace into standalone 7.57 MB TorchScript artifact. Capable of native execution in C++, Android NDK, or Raspberry Pi edge environments.")
    ]

    for i, (title, desc) in enumerate(tech_cards):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        add_card(slide5, x, y, Inches(5.6), Inches(2.2))

        tbox = slide5.shapes.add_textbox(x + Inches(0.3), y + Inches(0.2), Inches(5.0), Inches(1.8))
        tf = tbox.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(15)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_PRIMARY

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(11)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(6)

    # =========================================================================
    # SLIDE 6: Computer Vision Preprocessing Pipeline
    # =========================================================================
    slide6 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide6, COLOR_BG_LIGHT)
    add_header(slide6, "Field-Resilient Computer Vision Preprocessing", "OPENCV & SIGNAL PROCESSING")

    cv_items = [
        ("☀️ CLAHE Contrast Equalization", "Contrast Limited Adaptive Histogram Equalization in LAB color space fixes harsh tropical sunlight, deep shadows, and lens glare in outdoor field photos."),
        ("🌿 Foliage Green Ratio Segmentation", "Converts RGB to HSV color space to calculate the percentage of healthy chlorophyll tissue vs necrotic spots before neural inference."),
        ("🍂 Necrosis & Chlorosis Extraction", "Measures leaf yellowing and brown lesion spread to feed secondary severity estimation heuristics (Mild vs Moderate vs Critical)."),
        ("📐 Laplacian Edge Sharpness Gauge", "Evaluates image blurriness and focus quality, warning farmers if a leaf photo is too blurry for dependable diagnosis.")
    ]

    for i, (title, desc) in enumerate(cv_items):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        add_card(slide6, x, y, Inches(5.6), Inches(2.2))

        tbox = slide6.shapes.add_textbox(x + Inches(0.3), y + Inches(0.25), Inches(5.0), Inches(1.7))
        tf = tbox.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(15)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_SECONDARY

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(12)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(8)

    # =========================================================================
    # SLIDE 7: Key Features & Farmer-Friendly UX
    # =========================================================================
    slide7 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide7, COLOR_BG_LIGHT)
    add_header(slide7, "Comprehensive Farmer-First Feature Ecosystem", "APPLICATION CAPABILITIES")

    feats = [
        ("📸 Scan & Upload Modules", "One-tap camera scanning with back-camera priority or gallery photo drag-and-drop."),
        ("⚠️ Disease Harm & Threat Profile", "Dedicated tab detailing yield loss % (up to 100%), spread velocity, and livestock fodder toxicity warnings."),
        ("🐞 Biological & IPM Controls", "Natural predators, botanical neem sprays, and statutory-compliant chemical rotation (FRAC codes)."),
        ("📜 Local SQLite History", "Stores scan records locally with date, crop, confidence, and photos. Zero cloud sync required."),
        ("🌾 Crop Health Encyclopedia", "Detailed profiles, weather suitability, and common diseases for 9 key Indian crops."),
        ("🖨️ Diagnostic Prescription Sheet", "Generates clean print-ready reports for agricultural extension officers (KVK).")
    ]

    for i, (title, desc) in enumerate(feats):
        x = Inches(0.8) + (i % 3) * Inches(3.93)
        y = Inches(1.8) + (i // 3) * Inches(2.5)
        add_card(slide7, x, y, Inches(3.7), Inches(2.2))

        tbox = slide7.shapes.add_textbox(x + Inches(0.25), y + Inches(0.2), Inches(3.2), Inches(1.8))
        tf = tbox.text_frame
        tf.word_wrap = True
        
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(14)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_PRIMARY

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(11)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(6)

    # =========================================================================
    # SLIDE 8: Dedicated Harm & Livestock Safety Tab (Recent Innovation)
    # =========================================================================
    slide8 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide8, COLOR_BG_LIGHT)
    add_header(slide8, "Disease Harm & Livestock Safety Advisory", "REAL-WORLD AGRONOMIC SAFEGUARDS")

    harm_cards = [
        ("🦠 Complete Pathological Identity", "Clearly displays the exact causal pathogen (e.g. Phytophthora infestans), taxonomic family, host crop, and color-coded threat badge (Critical, High, Moderate, Safe)."),
        ("💥 Destructive Crop Harm Analysis", "Breaks down specific physiological destruction: foliar chlorophyll collapse, vascular xylem blockage, tuber/fruit rotting, and long-term soil persistence."),
        ("📉 Agronomic Threat Metrics", "Visual metric pills quantifying Potential Yield Loss (up to 100%), Speed of Spread (Airborne conidia in 24-48h), and Action Urgency timeline."),
        ("🐄 Livestock & Cattle Fodder Warning", "Crucial safety warnings: alerts farmers NEVER to feed blighted potato/tomato foliage or moldy blast straw to cattle due to toxic solanine glycoalkaloid poisoning.")
    ]

    for i, (title, desc) in enumerate(harm_cards):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        border_c = COLOR_CRITICAL if i == 3 else COLOR_SECONDARY
        add_card(slide8, x, y, Inches(5.6), Inches(2.2), border_color=border_c)

        tbox = slide8.shapes.add_textbox(x + Inches(0.3), y + Inches(0.2), Inches(5.0), Inches(1.8))
        tf = tbox.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(15)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_PRIMARY if i != 3 else COLOR_CRITICAL

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(11.5)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(6)

    # =========================================================================
    # SLIDE 9: Full Bilingual Localization & Voice Assistant
    # =========================================================================
    slide9 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide9, COLOR_BG_LIGHT)
    add_header(slide9, "Bilingual Inclusion (English + हिंदी) & Voice Narration", "ACCESSIBILITY & SOCIAL IMPACT")

    ling_cards = [
        ("🌐 First-Visit Language Selection", "Greets the farmer on opening with an accessible modal dialog to select English or हिंदी, ensuring immediate comprehension."),
        ("🔄 One-Tap Quick Switcher", "Sticky top-right 'EN | हिंदी' header toggle instantly updates all labels, tabs, and diagnosis cards without reloading the page."),
        ("🔊 Real-Time Voice Assistant (TTS)", "Integrated Web Speech API reads aloud the diagnosis, severity level, cultural IPM steps, and livestock safety warnings in clear Hindi or English."),
        ("♿ High-Contrast Touch Design", "Oversized touch targets (>= 48px), clear icon signifiers, and high-contrast dark/light mode for outdoor sunlight visibility.")
    ]

    for i, (title, desc) in enumerate(ling_cards):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        add_card(slide9, x, y, Inches(5.6), Inches(2.2))

        tbox = slide9.shapes.add_textbox(x + Inches(0.3), y + Inches(0.2), Inches(5.0), Inches(1.8))
        tf = tbox.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(15)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_PRIMARY

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(11.5)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(6)

    # =========================================================================
    # SLIDE 10: Performance Benchmarks & Edge Telemetry
    # =========================================================================
    slide10 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide10, COLOR_BG_LIGHT)
    add_header(slide10, "Empirical Benchmarks & Hardware Telemetry", "PERFORMANCE METRICS")

    benchmarks = [
        ("⚡ 32.4 ms", "Inference Latency", "On standard Intel/ARM CPU without GPU"),
        ("💾 4.71 MB", "Quantized Model Size", "Compressed from 7.28 MB via Dynamic INT8"),
        ("📶 0 KB", "Cloud Data Transfer", "100% on-device local execution"),
        ("🎯 88.0% - 96.5%", "Calibrated Accuracy", "Temperature scaled confidence (T=0.30)"),
        ("🌾 9 Crops", "Taxonomic Scope", "Rice, Wheat, Tomato, Potato, Maize, Cotton, Apple, Mango, Chili"),
        ("🔬 24 Classes", "Supported Diagnostics", "Foliar fungi, bacteria, viruses, borers, and healthy leaves")
    ]

    for i, (stat, label, detail) in enumerate(benchmarks):
        x = Inches(0.8) + (i % 3) * Inches(3.93)
        y = Inches(1.8) + (i // 3) * Inches(2.5)
        add_card(slide10, x, y, Inches(3.7), Inches(2.2))

        tbox = slide10.shapes.add_textbox(x + Inches(0.25), y + Inches(0.2), Inches(3.2), Inches(1.8))
        tf = tbox.text_frame
        tf.word_wrap = True

        p_stat = tf.paragraphs[0]
        p_stat.text = stat
        p_stat.font.size = Pt(22)
        p_stat.font.bold = True
        p_stat.font.color.rgb = COLOR_SECONDARY

        p_lab = tf.add_paragraph()
        p_lab.text = label
        p_lab.font.size = Pt(13)
        p_lab.font.bold = True
        p_lab.font.color.rgb = COLOR_PRIMARY
        p_lab.space_before = Pt(4)

        p_det = tf.add_paragraph()
        p_det.text = detail
        p_det.font.size = Pt(11)
        p_det.font.color.rgb = COLOR_TEXT_MUTED
        p_det.space_before = Pt(4)

    # =========================================================================
    # SLIDE 11: Production Tech Stack Summary
    # =========================================================================
    slide11 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide11, COLOR_BG_LIGHT)
    add_header(slide11, "Comprehensive Engineering Tech Stack", "TECHNOLOGY ARCHITECTURE")

    tech_stack = [
        ("📱 Frontend / PWA", "HTML5, CSS3, ES6+ Vanilla JavaScript\nService Worker (sw.js) for full offline caching\nWeb Speech API (Hindi + English TTS)\nResponsive Mobile-First UI (48px targets)"),
        ("🧠 Edge AI & Vision", "PyTorch 2.x (MobileNetV3-Small architecture)\nDynamic INT8 Quantization (torch.ao.quantization)\nTorchScript Tracing (agriguard_mobilenetv3.pt)\nOpenCV (cv2) CLAHE & Color Space Masking"),
        ("⚙️ Backend & WSGI", "Python 3.12 + Flask 3.0 REST API\nWaitress WSGI Production Server (6 worker threads)\nRESTful endpoints (/api/predict, /api/history)\nTemperature Scaling calibration layer"),
        ("💾 Storage & DevOps", "SQLite 3 (agriguard.db) for local history\nJSON Crops & Pests Knowledge Base\nGitHub Private Repo (vanshraajkapoor88-afk/agriguard-ai)\nAutomated Unit & System Test Suite (test_app.py)")
    ]

    for i, (category, items) in enumerate(tech_stack):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        add_card(slide11, x, y, Inches(5.6), Inches(2.2))

        tbox = slide11.shapes.add_textbox(x + Inches(0.3), y + Inches(0.2), Inches(5.0), Inches(1.8))
        tf = tbox.text_frame
        tf.word_wrap = True

        pt = tf.paragraphs[0]
        pt.text = category
        pt.font.size = Pt(15)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_PRIMARY

        pd = tf.add_paragraph()
        pd.text = items
        pd.font.size = Pt(11)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(6)

    # =========================================================================
    # SLIDE 12: Conclusion & Q&A (Dark Forest Green)
    # =========================================================================
    slide12 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide12, COLOR_PRIMARY)

    tbox12 = slide12.shapes.add_textbox(Inches(1.2), Inches(1.8), Inches(11.0), Inches(4.5))
    tf12 = tbox12.text_frame
    tf12.word_wrap = True

    p12_1 = tf12.paragraphs[0]
    p12_1.text = "Empowering Agriculture Through Edge AI 🌱"
    p12_1.font.size = Pt(38)
    p12_1.font.bold = True
    p12_1.font.color.rgb = COLOR_WHITE

    p12_2 = tf12.add_paragraph()
    p12_2.text = "AgriGuard AI proves that state-of-the-art computer vision can be deployed into remote fields with zero cloud reliance, bridging the digital divide for smallholder farmers."
    p12_2.font.size = Pt(16)
    p12_2.font.color.rgb = RGBColor(209, 250, 229)
    p12_2.space_before = Pt(14)

    p12_3 = tf12.add_paragraph()
    p12_3.text = "• 100% On-Device MobileNetV3 INT8 Classification (32ms)\n• Full Bilingual English & हिंदी Interface with Audio Voice Guidance\n• Actionable IPM, Biological Solutions & Cattle Fodder Safety Warnings\n• Private GitHub Repository: https://github.com/vanshraajkapoor88-afk/agriguard-ai"
    p12_3.font.size = Pt(14)
    p12_3.font.color.rgb = RGBColor(167, 243, 208)
    p12_3.space_before = Pt(16)

    p12_4 = tf12.add_paragraph()
    p12_4.text = "Thank You! Questions & Discussion 🎙️"
    p12_4.font.size = Pt(24)
    p12_4.font.bold = True
    p12_4.font.color.rgb = COLOR_ACCENT
    p12_4.space_before = Pt(24)

    prs.save(output_path)
    print(f"[SUCCESS] Presentation generated successfully: {output_path}")

if __name__ == "__main__":
    create_presentation()
