"""
AgriGuard AI - Complete Master Presentation Generator (Flutter Edition)
Replicates the 8-page PDF blueprint exactly and establishes FLUTTER as the core frontend:
- Frontend: 100% Flutter 3.13+ (Dart) Native Cross-Platform Mobile Client (org.agriguard.agriguard_mobile)
- Languages Used: Dart 3.13+, Python 3.12, C/C++ (TFLite FFI), SQL (PostgreSQL & SQLite)
- Edge AI: MobileNetV1 QAT 310KB TFLite + MobileNetV3-Small INT8 + OpenCV CLAHE + Temperature Scaling
- Flutter Integration: tflite_flutter native C++ interpreter bindings, Dart background isolates, image_picker, shared_preferences
- Backend: FastAPI + PostgreSQL 18 + Firebase Auth REST on port 8080; Flask + Waitress WSGI on port 5000
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def build_presentation(output_path="AgriGuard_AI_Complete_Presentation.pptx"):
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # Master Color Palette matching PDF & Technical Report
    COLOR_DARK_GREEN = RGBColor(15, 62, 46)     # Deep Forest Green #0F3E2E (Title / Conclusion)
    COLOR_FOREST = RGBColor(23, 63, 50)         # Secondary Forest #173F32
    COLOR_EMERALD = RGBColor(46, 125, 50)       # Accent Green #2E7D32
    COLOR_LIME = RGBColor(220, 235, 152)        # Brand Lime #DCEB98
    COLOR_FLUTTER_BLUE = RGBColor(2, 125, 253)  # Official Flutter Blue #027DFD
    COLOR_AMBER = RGBColor(217, 119, 6)         # Warning / Accent Gold #D97706
    COLOR_RED = RGBColor(220, 38, 38)           # Critical / Threat Red #DC2626
    COLOR_BLUE = RGBColor(37, 99, 235)          # Tech / Voice Blue #2563EB
    COLOR_PURPLE = RGBColor(126, 34, 206)       # Data / DB Purple #7E22CE
    COLOR_BG_LIGHT = RGBColor(246, 248, 246)    # Light Sage Canvas #F6F8F6
    COLOR_WHITE = RGBColor(255, 255, 255)
    COLOR_TEXT_DARK = RGBColor(30, 41, 59)      # Slate Dark #1E293B
    COLOR_TEXT_MUTED = RGBColor(100, 116, 139)  # Slate Muted #64748B
    COLOR_BORDER_LIGHT = RGBColor(226, 232, 240)# Card Border
    COLOR_CARD_DARK = RGBColor(26, 77, 58)      # Dark Tag Background

    blank_layout = prs.slide_layouts[6]

    def set_bg(slide, color):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, prs.slide_height)
        bg.fill.solid()
        bg.fill.fore_color.rgb = color
        bg.line.fill.background()
        return bg

    def add_header(slide, title, category="AGRICULTURAL INTELLIGENCE // FUTURIX 2026"):
        box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(1.15))
        tf = box.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0

        p_cat = tf.paragraphs[0]
        p_cat.text = category.upper()
        p_cat.font.size = Pt(10)
        p_cat.font.bold = True
        p_cat.font.color.rgb = COLOR_EMERALD

        p_title = tf.add_paragraph()
        p_title.text = title
        p_title.font.size = Pt(24)
        p_title.font.bold = True
        p_title.font.color.rgb = COLOR_DARK_GREEN
        p_title.space_before = Pt(3)

    def add_card(slide, left, top, width, height, bg_color=COLOR_WHITE, border_color=COLOR_BORDER_LIGHT, border_width=1.5):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = bg_color
        if border_color:
            card.line.color.rgb = border_color
            card.line.width = Pt(border_width)
        else:
            card.line.fill.background()
        return card

    # =========================================================================
    # SLIDE 1: Title Slide (Replicating PDF Page 1 with Flutter prominence)
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_bg(s1, COLOR_DARK_GREEN)

    # Category banner
    cbox = s1.shapes.add_textbox(Inches(1.2), Inches(1.8), Inches(10.5), Inches(0.4))
    ctf = cbox.text_frame
    ctf.word_wrap = True
    cp = ctf.paragraphs[0]
    cp.text = "AGRICULTURAL INTELLIGENCE // FLUTTER & ON-DEVICE EDGE AI"
    cp.font.size = Pt(13)
    cp.font.bold = True
    cp.font.color.rgb = RGBColor(167, 243, 208)

    # Main Title
    tbox1 = s1.shapes.add_textbox(Inches(1.2), Inches(2.2), Inches(10.5), Inches(1.6))
    ttf1 = tbox1.text_frame
    ttf1.word_wrap = True
    tp1 = ttf1.paragraphs[0]
    tp1.text = "AgriGuard AI 🌾"
    tp1.font.size = Pt(54)
    tp1.font.bold = True
    tp1.font.color.rgb = COLOR_WHITE

    # Subtitle
    tp2 = ttf1.add_paragraph()
    tp2.text = "Edge-Optimized Crop Disease Detection & Pest Management System"
    tp2.font.size = Pt(22)
    tp2.font.color.rgb = RGBColor(220, 235, 152) # Brand Lime
    tp2.space_before = Pt(8)

    # 4 Meta Badges at Bottom (Flutter + Edge Badges)
    meta_badges = [
        "📱 Flutter & Dart",
        "⚡ 32ms Latency",
        "📶 100% Offline",
        "🌐 Bilingual Support"
    ]
    b_w = Inches(2.6)
    b_gap = Inches(0.25)
    b_start_x = Inches(1.2)
    b_y = Inches(4.8)

    for i, tag in enumerate(meta_badges):
        x = b_start_x + i * (b_w + b_gap)
        add_card(s1, x, b_y, b_w, Inches(0.7), bg_color=COLOR_CARD_DARK, border_color=RGBColor(38, 92, 59))
        tbox = s1.shapes.add_textbox(x, b_y, b_w, Inches(0.7))
        tf = tbox.text_frame
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        p.text = tag
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = COLOR_WHITE

    # =========================================================================
    # SLIDE 2: The Field Reality (Replicating PDF Page 2 exactly)
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_bg(s2, COLOR_BG_LIGHT)
    add_header(s2, "The Field Reality", "PROBLEM STATEMENT // FIELD CONDITIONS")

    sub_box = s2.shapes.add_textbox(Inches(0.8), Inches(1.4), Inches(11.7), Inches(0.4))
    sub_tf = sub_box.text_frame
    sub_p = sub_tf.paragraphs[0]
    sub_p.text = "Why traditional cloud AI fails rural smallholder farmers."
    sub_p.font.size = Pt(14)
    sub_p.font.color.rgb = COLOR_TEXT_MUTED

    problems = [
        ("📶", "Zero Connectivity", "68% of agricultural smallholdings operate in poor 2G/3G or total dead zones where cloud APIs fail completely."),
        ("🍃", "Catastrophic Losses", "Pests and foliar plant pathogens destroy up to 40% of agricultural yields annually ($220B loss globally)."),
        ("🧪", "Toxic Overuse", "Without early diagnosis, farmers indiscriminately spray toxic broad-spectrum pesticides, killing beneficial fauna."),
        ("🗣️", "Language Barrier", "English-only and complex text interfaces fail rural farmers who require intuitive Flutter visual design and native Hindi voice.")
    ]

    for i, (icon, title, desc) in enumerate(problems):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.9) + row * Inches(2.5)
        add_card(s2, x, y, Inches(5.6), Inches(2.2))

        ibox = s2.shapes.add_textbox(x + Inches(0.3), y + Inches(0.2), Inches(0.8), Inches(0.8))
        itf = ibox.text_frame
        itf.paragraphs[0].text = icon
        itf.paragraphs[0].font.size = Pt(28)

        tbox = s2.shapes.add_textbox(x + Inches(1.0), y + Inches(0.2), Inches(4.3), Inches(1.8))
        tf = tbox.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(17)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_DARK_GREEN

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(12)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(6)

    # =========================================================================
    # SLIDE 3: The AgriGuard Solution (Replicating PDF Page 3 with Flutter)
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_bg(s3, COLOR_BG_LIGHT)
    add_header(s3, "The AgriGuard Solution", "CORE ARCHITECTURE // VALUE PROPOSITION")

    sol_box = s3.shapes.add_textbox(Inches(0.8), Inches(1.6), Inches(6.5), Inches(5.2))
    stf = sol_box.text_frame
    stf.word_wrap = True

    sol_items = [
        ("100% Offline Flutter AI", "Native Flutter application running on-device TFLite neural inference in ~32ms with 0 KB cloud bandwidth."),
        ("Broad Taxonomic Scope", "Full coverage across 9 key crops and 24 foliar pathogen & borer classes."),
        ("Sustainable Management", "Statutory-compliant IPM bio-controls, natural predators, and safe chemical rotation."),
        ("Bilingual Voice Narration", "Native English and Hindi voice read-aloud built directly into Flutter for seamless farmer accessibility.")
    ]

    for idx, (head, body) in enumerate(sol_items):
        p_head = stf.paragraphs[0] if idx == 0 else stf.add_paragraph()
        p_head.text = f"✔  {head}"
        p_head.font.size = Pt(18)
        p_head.font.bold = True
        p_head.font.color.rgb = COLOR_EMERALD
        if idx > 0:
            p_head.space_before = Pt(14)

        p_body = stf.add_paragraph()
        p_body.text = f"     {body}"
        p_body.font.size = Pt(13)
        p_body.font.color.rgb = COLOR_TEXT_MUTED
        p_body.space_before = Pt(3)

    # Right Column: Visual Feature Showcase Card
    add_card(s3, Inches(7.5), Inches(1.6), Inches(5.0), Inches(5.0), bg_color=COLOR_DARK_GREEN)
    rtbox = s3.shapes.add_textbox(Inches(7.8), Inches(2.0), Inches(4.4), Inches(4.2))
    rtf = rtbox.text_frame
    rtf.word_wrap = True
    rp1 = rtf.paragraphs[0]
    rp1.text = "FLUTTER FIELD DEPLOYMENT"
    rp1.font.size = Pt(11)
    rp1.font.bold = True
    rp1.font.color.rgb = COLOR_LIME

    rp2 = rtf.add_paragraph()
    rp2.text = "Built in Flutter for Real Hands in Real Fields"
    rp2.font.size = Pt(22)
    rp2.font.bold = True
    rp2.font.color.rgb = COLOR_WHITE
    rp2.space_before = Pt(6)

    rp3 = rtf.add_paragraph()
    rp3.text = "• Flutter Material 3 UI with 48px touch targets\n• Native Camera integration with autofocus & orientation baking\n• Color-Coded Disease Severity Gauges\n• Complete Damage Breakdown & Threat Metrics\n• Real-Time Fodder Toxicity Advisory for Livestock\n• Local Offline SharedPreferences & SQLite History\n• Zero Sign-in Required for Core Leaf Diagnostics"
    rp3.font.size = Pt(13)
    rp3.font.color.rgb = RGBColor(209, 250, 229)
    rp3.space_before = Pt(16)

    # =========================================================================
    # SLIDE 4: Edge CV & Deep Learning Pipeline (Replicating PDF Page 4 with Flutter)
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_bg(s4, COLOR_BG_LIGHT)
    add_header(s4, "Edge CV & Deep Learning Pipeline", "OPTIMIZED FOR ZERO-RUNTIME DEPENDENCIES VIA FLUTTER & TENSORFLOW LITE")

    pipe_steps = [
        ("1. Flutter Capture", "📷", "ImagePicker & Camera", "Flutter camera capture with EXIF orientation baking and Laplacian focus sharpness filter rejecting blurry inputs."),
        ("2. CV Preprocess", "🔬", "Bilinear & CLAHE", "Dart half-pixel bilinear resize & CLAHE in-memory normalization; Foliage Green % & Necrosis extraction."),
        ("3. Edge CNN", "🧠", "Depthwise Separable", "MobileNet Depthwise Separable CNN architecture; 88% FLOP reduction; INT8 Quantized model via tflite_flutter."),
        ("4. Calibration", "📈", "Temperature Softmax", "Temperature Scaling (T=0.30) calibrates probabilities for 96% diagnostic certainty without class dilution.")
    ]

    for i, (step_num, icon, title, desc) in enumerate(pipe_steps):
        x = Inches(0.8) + i * Inches(2.98)
        y = Inches(1.8)
        add_card(s4, x, y, Inches(2.8), Inches(4.8))

        c_badge = s4.shapes.add_shape(MSO_SHAPE.OVAL, x + Inches(0.9), y + Inches(0.3), Inches(1.0), Inches(1.0))
        c_badge.fill.solid()
        c_badge.fill.fore_color.rgb = COLOR_EMERALD
        c_badge.line.fill.background()

        ibox = s4.shapes.add_textbox(x + Inches(0.9), y + Inches(0.3), Inches(1.0), Inches(1.0))
        ibox.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
        ip = ibox.text_frame.paragraphs[0]
        ip.alignment = PP_ALIGN.CENTER
        ip.text = icon
        ip.font.size = Pt(20)

        tbox = s4.shapes.add_textbox(x + Inches(0.2), y + Inches(1.5), Inches(2.4), Inches(3.0))
        tf = tbox.text_frame
        tf.word_wrap = True
        
        p1 = tf.paragraphs[0]
        p1.text = step_num
        p1.font.size = Pt(15)
        p1.font.bold = True
        p1.font.color.rgb = COLOR_DARK_GREEN

        p2 = tf.add_paragraph()
        p2.text = title
        p2.font.size = Pt(13)
        p2.font.bold = True
        p2.font.color.rgb = COLOR_EMERALD
        p2.space_before = Pt(3)

        p3 = tf.add_paragraph()
        p3.text = desc
        p3.font.size = Pt(11)
        p3.font.color.rgb = COLOR_TEXT_MUTED
        p3.space_before = Pt(8)

    # =========================================================================
    # SLIDE 5: Comprehensive Feature Ecosystem (Replicating PDF Page 5)
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_bg(s5, COLOR_BG_LIGHT)
    add_header(s5, "Comprehensive Feature Ecosystem", "APPLICATION CAPABILITIES & ACTIONABLE ADVISORY IN FLUTTER")

    ecosystem = [
        ("🔴", "Disease Harm & IPM", COLOR_RED, 
         "Yield threat % quantification (up to 100%), foliar photosynthetic collapse breakdown, and biological/organic chemical rotation strategies (FRAC codes)."),
        ("🟠", "Livestock Fodder Safety", COLOR_AMBER, 
         "Crucial veterinary safety alerts preventing toxic solanine glycoalkaloid poisoning in dairy cattle from blighted potato vines or moldy straw."),
        ("🔵", "Flutter Bilingual Voice (EN / हिंदी)", COLOR_BLUE, 
         "First-visit language selection, native platform Text-to-Speech audio narration, and oversized 48px touch UI designed for rural smartphone users."),
        ("🟣", "Local Data & Extension", COLOR_PURPLE, 
         "Local SharedPreferences & SQLite history journal tracking past scans, offline 9-crop health encyclopedia, and printable diagnostic prescription sheets.")
    ]

    for i, (icon, title, accent_color, desc) in enumerate(ecosystem):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        card = add_card(s5, x, y, Inches(5.6), Inches(2.2))

        stripe = s5.shapes.add_shape(MSO_SHAPE.RECTANGLE, x, y, Inches(0.12), Inches(2.2))
        stripe.fill.solid()
        stripe.fill.fore_color.rgb = accent_color
        stripe.line.fill.background()

        tbox = s5.shapes.add_textbox(x + Inches(0.35), y + Inches(0.2), Inches(5.0), Inches(1.8))
        tf = tbox.text_frame
        tf.word_wrap = True

        pt = tf.paragraphs[0]
        pt.text = f"{icon}  {title}"
        pt.font.size = Pt(16)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_DARK_GREEN

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(12)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(8)

    # =========================================================================
    # SLIDE 6: Programming Languages Used (Emphasizing Flutter / Dart)
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_bg(s6, COLOR_BG_LIGHT)
    add_header(s6, "Core Programming Languages & Engineering Roles", "TECHNICAL DEEP DIVE // FLUTTER & MULTI-LANGUAGE STACK")

    languages = [
        ("Dart 3.13+ (Flutter Frontend Engine)", "🎯", COLOR_FLUTTER_BLUE, [
            "Complete client UI: cross-platform Material 3 widgets ('org.agriguard.agriguard_mobile')",
            "tflite_flutter native C++ interpreter bindings & direct tensor memory mapping",
            "Asynchronous image decode, EXIF orientation & bilinear half-pixel resize",
            "Reactive state management, bilingual switching, and local storage",
            "HTTP REST client communication with Firebase Auth & FastAPI"
        ]),
        ("Python 3.12 (Model Training & Backend)", "🐍", COLOR_DARK_GREEN, [
            "PyTorch 2.x & TensorFlow Deep Learning model training & QAT",
            "OpenCV 4.8 image processing (CLAHE, HSV color masking)",
            "Dynamic INT8 Quantization & TorchScript JIT tracing",
            "FastAPI cloud backup service with PostgreSQL connection",
            "Waitress WSGI production runner & REST endpoints"
        ]),
        ("C / C++ (TensorFlow Lite Native Runtime)", "⚡", COLOR_AMBER, [
            "Android NDK native C++ execution via Flutter FFI bindings",
            "Direct CPU matrix multiplication for INT8 quantized tensors",
            "Zero Java JNI overhead; sub-35ms inference on ARM64 mobile hardware",
            "Runs completely self-contained within the compiled APK binary"
        ]),
        ("SQL (Postgres & SQLite)", "💾", COLOR_PURPLE, [
            "PostgreSQL 18: Account-scoped JSONB result metadata storage",
            "Idempotent schema migrations (001_scans.sql) with ON CONFLICT",
            "SQLite 3 / SharedPreferences: Local on-device history persistence",
            "ACID-compliant transactions ensuring zero data loss offline"
        ])
    ]

    for i, (lang, icon, color, bullets) in enumerate(languages):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        add_card(s6, x, y, Inches(5.6), Inches(2.2), border_color=color)

        tbox = s6.shapes.add_textbox(x + Inches(0.3), y + Inches(0.18), Inches(5.0), Inches(1.9))
        tf = tbox.text_frame
        tf.word_wrap = True

        pt = tf.paragraphs[0]
        pt.text = f"{icon}  {lang}"
        pt.font.size = Pt(15)
        pt.font.bold = True
        pt.font.color.rgb = color

        for b in bullets:
            pb = tf.add_paragraph()
            pb.text = f"• {b}"
            pb.font.size = Pt(10.5)
            pb.font.color.rgb = COLOR_TEXT_MUTED
            pb.space_before = Pt(2)

    # =========================================================================
    # SLIDE 7: Flutter Cross-Platform Architecture (Dedicated Flutter Deep Dive)
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_bg(s7, COLOR_BG_LIGHT)
    add_header(s7, "Frontend Architecture: Flutter Cross-Platform Client", "FLUTTER DEPLOYMENT // UI & EDGE SERVICES")

    flutter_cards = [
        ("📱 Native Flutter Mobile App (agriguard_mobile)", COLOR_DARK_GREEN, [
            "Cross-Platform Native Engine: Packaged as 'org.agriguard.agriguard_mobile' targeting Android 8.0+ smartphones and tablets.",
            "Material 3 Farmer Design: Forest (#173F32) and Cream (#F5F5EC) theme with high-contrast oversized 48px touch affordances.",
            "tflite_flutter Integration: Direct C++ TensorFlow Lite runtime executing INT8 models in a separate background isolate for smooth 60fps UI.",
            "Hardware Camera & Gallery: 'image_picker' with automatic orientation baking and EXIF tag normalization.",
            "Local Journal Persistence: 'shared_preferences' and 'path_provider' store scan logs and photos locally.",
            "Optional Cloud Backup Tab: User-controlled backup sync to FastAPI without mandatory cloud registration."
        ]),
        ("⚡ Flutter Edge AI Integration & On-Device Services", COLOR_FLUTTER_BLUE, [
            "Direct Memory Tensor Mapping: Binds Dart TypedData byte arrays directly to TFLite C++ memory buffers without translation lag.",
            "Native Text-to-Speech (TTS): Native platform voice engine reads aloud diagnoses, severity, and cattle safety warnings in Hindi & English.",
            "Dynamic Bilingual State: Instant one-tap language switching ('EN | हिंदी') without restarting the app.",
            "Offline First Resilience: 100% autonomous operation; zero network required for scanning, diagnosis, and history lookup.",
            "Optional Cloud Sync Page: 'backup_page.dart' connects to FastAPI via REST to back up metadata when connected.",
            "Zero Webview Dependency: Fully compiled AOT (Ahead-of-Time) native ARM64 machine code; no browser or webview required."
        ])
    ]

    for i, (title, color, bullets) in enumerate(flutter_cards):
        x = Inches(0.8) + i * Inches(5.9)
        y = Inches(1.8)
        add_card(s7, x, y, Inches(5.6), Inches(5.0), border_color=color)

        tbox = s7.shapes.add_textbox(x + Inches(0.3), y + Inches(0.25), Inches(5.0), Inches(4.5))
        tf = tbox.text_frame
        tf.word_wrap = True

        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(16)
        pt.font.bold = True
        pt.font.color.rgb = color

        for b in bullets:
            pb = tf.add_paragraph()
            pb.text = b
            pb.font.size = Pt(11)
            pb.font.color.rgb = COLOR_TEXT_MUTED
            pb.space_before = Pt(8)

    # =========================================================================
    # SLIDE 8: Edge AI Deep Dive: Models, Compression & QAT
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_bg(s8, COLOR_BG_LIGHT)
    add_header(s8, "Edge AI Deep Dive: Models & Compression", "EDGE INFERENCE // TFLITE & FLUTTER ISOLATE RUNTIME")

    ai_models = [
        ("MobileNetV1 QAT (Flutter TFLite)", "310 KB INT8", COLOR_EMERALD, [
            "Architecture: MobileNetV1 with alpha 0.25 width multiplier and 128x128x3 input.",
            "Quantization-Aware Training (QAT): Simulates low-precision integer quantization during training backprop.",
            "Model Size: Compressed from 865 KB (float) to 310,008 bytes (INT8) — a 64.19% reduction.",
            "Flutter TFLite Execution: Zero floating-point tensors in core path; executes on phone CPU in ~32ms via tflite_flutter.",
            "Android Benchmark: Tested on held-out PlantVillage photos with 137/150 correct (91.33% accuracy)."
        ]),
        ("MobileNetV3-Small (Edge Vision)", "4.71 MB INT8", COLOR_BLUE, [
            "Architecture: Depthwise Separable Convolutions + Squeeze-and-Excitation (SE) attention blocks.",
            "FLOPs Reduction: ~88% compute reduction compared to standard convolutional architectures.",
            "Post-Training Quantization: Dynamic INT8 quantization compresses PyTorch weights from 7.28 MB to 4.71 MB.",
            "TorchScript Export: Serialized via torch.jit.trace into 7.57 MB standalone artifact for zero-Python runtimes.",
            "Taxonomy: Covers 24 classes across 9 crops (Rice, Wheat, Tomato, Potato, Maize, Cotton, Apple, Mango, Chili)."
        ]),
        ("Temperature Scaling Calibration", "T = 0.30", COLOR_AMBER, [
            "Confidence Calibration: Prevents softmax probability dilution across large multiclass taxonomic outputs.",
            "Logit Transformation: Divides raw logits by temperature T=0.30 before computing final exponential softmax.",
            "Certainty Range: Delivers 88% to 96.5% confidence on confirmed leaf patterns while flagging blurred inputs."
        ]),
        ("Flutter Uncertainty Gate", "Heuristic Gate", COLOR_PURPLE, [
            "Uncertainty Rejection: Built directly into Flutter classifier ('uncertainScores') to protect farmers from misdiagnosis.",
            "Rejection Threshold: Flags scan as 'Uncertain' if top score < 0.70 or margin to 2nd rank < 0.15."
        ])
    ]

    for i, (title, tag, color, bullets) in enumerate(ai_models):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        add_card(s8, x, y, Inches(5.6), Inches(2.2), border_color=color)

        tbox = s8.shapes.add_textbox(x + Inches(0.3), y + Inches(0.18), Inches(5.0), Inches(1.9))
        tf = tbox.text_frame
        tf.word_wrap = True

        pt = tf.paragraphs[0]
        pt.text = f"{title} [{tag}]"
        pt.font.size = Pt(14)
        pt.font.bold = True
        pt.font.color.rgb = color

        for b in bullets:
            pb = tf.add_paragraph()
            pb.text = f"• {b}"
            pb.font.size = Pt(10.5)
            pb.font.color.rgb = COLOR_TEXT_MUTED
            pb.space_before = Pt(2)

    # =========================================================================
    # SLIDE 9: Backend Architecture & Cloud Synchronization
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_bg(s9, COLOR_BG_LIGHT)
    add_header(s9, "Backend Architecture: Edge WSGI & Cloud API", "SERVER & PERSISTENCE LAYER FOR FLUTTER CLIENT")

    backend_cards = [
        ("⚙️ Local Edge Serving Server (Flask + Waitress)", COLOR_DARK_GREEN, [
            "Local Offline Edge Host: Runs directly on local host or field laptop at http://127.0.0.1:5000.",
            "Production WSGI Server: Waitress WSGI with 6 worker threads for crash-resilient multi-client service.",
            "OpenCV Preprocessing Pipeline: In-memory CLAHE contrast enhancement & green/necrosis ratio analysis.",
            "REST Endpoints: /api/predict (multipart image inference), /api/history (SQLite CRUD), /api/crops, /api/model-info.",
            "Auto-Recovery Loop: Automatically restarts WSGI listener on transient socket errors."
        ]),
        ("☁️ Cloud Backup & Sync Service (FastAPI + PostgreSQL)", COLOR_BLUE, [
            "FastAPI Cloud Architecture: Asynchronous REST backend running on port 8080 connected to Flutter Backup tab.",
            "Firebase Authentication: Email/password authentication via REST API; Admin SDK verifies ID tokens server-side.",
            "PostgreSQL 18 Storage: Stores account-scoped diagnostic metadata in JSONB columns (no image bytes stored).",
            "Idempotent Uploads: Uses PostgreSQL ON CONFLICT DO UPDATE; repeated uploads do not duplicate records.",
            "Security & Privacy: Photos, passwords, and refresh tokens remain strictly on phone memory; never stored remotely."
        ])
    ]

    for i, (title, color, bullets) in enumerate(backend_cards):
        x = Inches(0.8) + i * Inches(5.9)
        y = Inches(1.8)
        add_card(s9, x, y, Inches(5.6), Inches(5.0), border_color=color)

        tbox = s9.shapes.add_textbox(x + Inches(0.3), y + Inches(0.25), Inches(5.0), Inches(4.5))
        tf = tbox.text_frame
        tf.word_wrap = True

        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(16)
        pt.font.bold = True
        pt.font.color.rgb = color

        for b in bullets:
            pb = tf.add_paragraph()
            pb.text = b
            pb.font.size = Pt(11)
            pb.font.color.rgb = COLOR_TEXT_MUTED
            pb.space_before = Pt(8)

    # =========================================================================
    # SLIDE 10: Agronomic Impact & Livestock Safety Advisory
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_bg(s10, COLOR_BG_LIGHT)
    add_header(s10, "Agronomic Impact & Livestock Safety Advisory", "FARM INTEGRATION & BIOLOGICAL SAFETY")

    advisory_items = [
        ("🌾 9 Key Crops Covered", "Complete agronomic encyclopedias for Rice, Wheat, Tomato, Potato, Maize, Cotton, Apple, Mango, and Chili."),
        ("📉 Yield Loss Mitigation", "Quantifies potential yield damage (e.g. 70-100% loss in Potato Late Blight within 7-10 days) to trigger timely scouting."),
        ("🐄 Livestock Fodder Warning", "Crucial alert: strictly warns farmers NEVER to feed blighted potato vines or green tubers to cattle due to toxic solanine glycoalkaloid poisoning."),
        ("🧪 Integrated Pest Management (IPM)", "Rotates FRAC-coded fungicides to eliminate resistance; emphasizes biocontrols (Trichoderma, neem oil, ladybird beetles).")
    ]

    for i, (title, desc) in enumerate(advisory_items):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(2.5)
        border_c = COLOR_RED if i == 2 else COLOR_EMERALD
        add_card(s10, x, y, Inches(5.6), Inches(2.2), border_color=border_c)

        tbox = s10.shapes.add_textbox(x + Inches(0.3), y + Inches(0.2), Inches(5.0), Inches(1.8))
        tf = tbox.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(16)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_DARK_GREEN if i != 2 else COLOR_RED

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(12)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(6)

    # =========================================================================
    # SLIDE 11: Telemetry & Production Stack (Replicating PDF Page 6 with Flutter)
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_bg(s11, COLOR_BG_LIGHT)
    add_header(s11, "Telemetry & Production Stack", "EMPIRICAL BENCHMARKS // TECHNICAL METRICS")

    # Left Column: Empirical Benchmarks Card
    add_card(s11, Inches(0.8), Inches(1.6), Inches(5.6), Inches(5.1))
    ltbox = s11.shapes.add_textbox(Inches(1.1), Inches(1.8), Inches(5.0), Inches(4.7))
    ltf = ltbox.text_frame
    ltf.word_wrap = True

    lp1 = ltf.paragraphs[0]
    lp1.text = "Empirical Benchmarks"
    lp1.font.size = Pt(18)
    lp1.font.bold = True
    lp1.font.color.rgb = COLOR_EMERALD

    bench_data = [
        ("Inference Latency", "32.4 ms", "Real-time on low-cost smartphone CPU via Flutter"),
        ("TFLite QAT Model", "310 KB", "INT8 Quantized; 64.19% file compression"),
        ("MobileNetV3 Model", "4.71 MB", "Dynamic INT8 Quantized; 1.78M parameters"),
        ("Network Transfer", "0 KB", "Complete offline on-device autonomy"),
        ("Diagnostic Accuracy", "91.33% - 96.5%", "Calibrated certainty on test photographs")
    ]

    for metric, val, desc in bench_data:
        pm = ltf.add_paragraph()
        pm.text = f"{metric}: {val}"
        pm.font.size = Pt(13)
        pm.font.bold = True
        pm.font.color.rgb = COLOR_DARK_GREEN
        pm.space_before = Pt(10)

        pd = ltf.add_paragraph()
        pd.text = f"  └ {desc}"
        pd.font.size = Pt(11)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(1)

    # Right Column: Technology Stack Card (Pure Flutter)
    add_card(s11, Inches(6.8), Inches(1.6), Inches(5.7), Inches(5.1))
    rtbox = s11.shapes.add_textbox(Inches(7.1), Inches(1.8), Inches(5.1), Inches(4.7))
    rtf = rtbox.text_frame
    rtf.word_wrap = True

    rp1 = rtf.paragraphs[0]
    rp1.text = "Technology Stack"
    rp1.font.size = Pt(18)
    rp1.font.bold = True
    rp1.font.color.rgb = COLOR_EMERALD

    stack_data = [
        ("Frontend Ecosystem", "Flutter 3.13+ (Dart) — Native cross-platform Android mobile app, Material 3 UI, tflite_flutter FFI, image_picker, shared_preferences, path_provider"),
        ("AI Engine & Vision", "PyTorch 2.x, MobileNetV1 QAT, MobileNetV3-Small INT8, TensorFlow Lite (tflite_flutter), TorchScript, OpenCV CLAHE"),
        ("Backend & Serving", "Python 3.12, Waitress WSGI on 5000, FastAPI on 8080, Firebase Auth REST integration"),
        ("Storage & DevOps", "SQLite 3 local journal, PostgreSQL 18 JSONB backup, GitHub Private Repo, pytest suite")
    ]

    for title, desc in stack_data:
        pt = rtf.add_paragraph()
        pt.text = title
        pt.font.size = Pt(13)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_DARK_GREEN
        pt.space_before = Pt(10)

        pd = rtf.add_paragraph()
        pd.text = f"  └ {desc}"
        pd.font.size = Pt(11)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(2)

    # =========================================================================
    # SLIDE 12: Empowering the Farmer (Replicating PDF Page 7 with Flutter)
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    set_bg(s12, COLOR_DARK_GREEN)

    lbox = s12.shapes.add_textbox(Inches(1.2), Inches(1.6), Inches(10.9), Inches(1.0))
    ltf = lbox.text_frame
    ltf.word_wrap = True
    lp = ltf.paragraphs[0]
    lp.alignment = PP_ALIGN.CENTER
    lp.text = "🌱"
    lp.font.size = Pt(44)

    cbox12 = s12.shapes.add_textbox(Inches(1.2), Inches(2.5), Inches(10.9), Inches(2.2))
    ctf12 = cbox12.text_frame
    ctf12.word_wrap = True

    cp1 = ctf12.paragraphs[0]
    cp1.alignment = PP_ALIGN.CENTER
    cp1.text = "Empowering the Farmer"
    cp1.font.size = Pt(46)
    cp1.font.bold = True
    cp1.font.color.rgb = COLOR_WHITE

    cp2 = ctf12.add_paragraph()
    cp2.alignment = PP_ALIGN.CENTER
    cp2.text = "AgriGuard AI brings native Flutter edge intelligence directly into the hands of smallholder farmers with zero cloud dependence."
    cp2.font.size = Pt(18)
    cp2.font.color.rgb = RGBColor(209, 250, 229)
    cp2.space_before = Pt(12)

    repo_card = add_card(s12, Inches(3.2), Inches(5.0), Inches(6.9), Inches(1.2), bg_color=COLOR_CARD_DARK, border_color=RGBColor(38, 92, 59))
    rbox = s12.shapes.add_textbox(Inches(3.4), Inches(5.1), Inches(6.5), Inches(1.0))
    rtf = rbox.text_frame
    rtf.word_wrap = True
    
    rp1 = rtf.paragraphs[0]
    rp1.alignment = PP_ALIGN.CENTER
    rp1.text = "PRIVATE HACKATHON REPOSITORY"
    rp1.font.size = Pt(10)
    rp1.font.bold = True
    rp1.font.color.rgb = COLOR_LIME

    rp2 = rtf.add_paragraph()
    rp2.alignment = PP_ALIGN.CENTER
    rp2.text = "github.com/vanshraajkapoor88-afk/agriguard-ai"
    rp2.font.size = Pt(16)
    rp2.font.bold = True
    rp2.font.color.rgb = COLOR_WHITE
    rp2.space_before = Pt(4)

    # =========================================================================
    # SLIDE 13: References & Technical Provenance Ledger
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    set_bg(s13, COLOR_BG_LIGHT)
    add_header(s13, "References & Technical Provenance Ledger", "VERIFIABLE SOURCES // HACKATHON AUDIT")

    refs = [
        ("[R1] PlantVillage Dataset", "Mohanty, Hughes & Salathe (2016), DOI 10.3389/fpls.2016.01419. Pinned photographic subset with SHA-256 hashes."),
        ("[R2] MobileNets Architecture", "Howard et al. (2017), Efficient Convolutional Neural Networks for Mobile Vision. Depthwise Separable Convolutions."),
        ("[R3] Quantization-Aware Training", "TensorFlow & PyTorch QAT. Simulates low-precision integer arithmetic during model training."),
        ("[R4] Flutter TensorFlow Lite", "tflite_flutter (v0.12.1). Native C++ interpreter bindings with background isolate processing."),
        ("[R5] PostgreSQL 18 & FastAPI", "ACID transactional JSONB storage with ON CONFLICT DO UPDATE idempotent write contracts."),
        ("[R6] Firebase Authentication REST", "REST-based identity token derivation with server-side Admin SDK verification.")
    ]

    for i, (title, desc) in enumerate(refs):
        col = i % 2
        row = i // 2
        x = Inches(0.8) + col * Inches(5.9)
        y = Inches(1.8) + row * Inches(1.7)
        add_card(s13, x, y, Inches(5.6), Inches(1.5))

        tbox = s13.shapes.add_textbox(x + Inches(0.25), y + Inches(0.15), Inches(5.1), Inches(1.2))
        tf = tbox.text_frame
        tf.word_wrap = True

        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.size = Pt(13)
        pt.font.bold = True
        pt.font.color.rgb = COLOR_DARK_GREEN

        pd = tf.add_paragraph()
        pd.text = desc
        pd.font.size = Pt(10.5)
        pd.font.color.rgb = COLOR_TEXT_MUTED
        pd.space_before = Pt(4)

    prs.save(output_path)
    print(f"[SUCCESS] Complete master presentation generated with FLUTTER frontend: {output_path}")

if __name__ == "__main__":
    build_presentation()
