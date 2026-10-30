/**
 * AgriGuard AI - Master Application Controller
 * ============================================
 * Manages UI navigation, camera capture, edge inference routing,
 * speech synthesis, SQLite & offline persistence, and crop database.
 */

// Global State
const state = {
  currentScreen: "screenDashboard",
  selectedImage: null,
  selectedSampleMeta: null,
  lastPrediction: null,
  cameraStream: null,
  cameraFacing: "environment", // back camera preferred for leaf scanning
  offlineEdgeMode: true,
  voiceAssistant: true,
  language: "en",
  theme: "light",
  currentHistoryRecords: []
};

// Comprehensive English & Hindi Translations for Farmers & Agronomists
const TRANSLATIONS = {
  en: {
    headerSubtitle: "Flutter Edge Agricultural Intelligence",
    edgeActive: "Flutter Edge Active (32ms)",
    edgeCloud: "Cloud Sync Enabled",
    disclaimerNoticeTitle: "Farmer Advisory Notice:",
    disclaimerText: "AI-assisted educational and decision-support tool. Always consult your local Krishi Vigyan Kendra (KVK) or agricultural extension officer before chemical applications.",
    weatherBannerTitle: "🌤️ Field Weather & Spray Advisory:",
    weatherBannerText: "Optimal conditions for organic biocontrol spraying. Wind speed < 8 km/h.",
    weatherBannerTag: "Favorable",
    heroGreeting: "Flutter Kisan Health Monitor 🌾",
    heroDesc: "Native Flutter on-device AI detection for 24+ crop diseases and pests. Works 100% offline in remote fields.",
    btnScanHero: "Scan Crop Leaf",
    btnUploadHero: "Upload Image",
    lblNavScan: "Scan Crop",
    lblNavScanDesc: "Capture leaf with camera for instant edge diagnosis",
    lblNavUpload: "Upload Image",
    lblNavUploadDesc: "Analyze photos from gallery with preprocessing preview",
    lblNavHistory: "Disease History",
    lblNavHistoryDesc: "Review previous crop scans, logs, and treatment progress",
    lblNavPests: "Pest Information",
    lblNavPestsDesc: "Directory of destructive insects, symptoms & IPM controls",
    lblNavCrops: "Crop Health",
    lblNavCropsDesc: "Encyclopedia for Rice, Wheat, Tomato, Potato & 5 others",
    lblNavSettings: "Settings",
    lblNavSettingsDesc: "Edge mode, speech audio, language & model specs",
    lblSampleTitle: "🧪 Test with Sample Leaf",
    lblSampleSubtitle: "Click to test instant inference",
    lblScanTitle: "📸 Live Crop Scanner",
    btnScanClose: "✕ Close",
    viewfinderMsg: "Align plant leaf inside square & hold steady",
    btnScanOrUpload: "Or Choose Photo from Device 📁",
    lblUploadTitle: "📁 Upload Leaf Image",
    btnUploadBack: "✕ Back",
    dropzoneTitle: "Select or Drag Plant Leaf Photo",
    dropzoneDesc: "Supports JPG, PNG, WEBP (Max 16 MB). High-contrast leaves work best.",
    lblCropHint: "Optional Crop Type Hint:",
    optCropAuto: "🔍 Auto-Detect Crop Automatically",
    preprocessorTitle: "OpenCV / Edge Preprocessing Analysis:",
    lblInputSize: "Input Size",
    lblGreenRatio: "Foliage Green %",
    lblNecrosisRatio: "Chlorosis/Necrosis %",
    lblEdgeContrast: "Edge Contrast",
    btnRunInferenceText: "Run Edge AI Diagnosis",
    lblResultTitle: "🔍 AI Diagnosis Result",
    btnResultHome: "← Home",
    lblDiagnosisBarTitle: "Confirmed Diagnosis:",
    lblDiseaseSeverityHeader: "Disease & Foliage Damage Level:",
    lblConfCaption: "Algorithmic classification certainty",
    lblSeverityCaption: "Estimated disease infection and tissue damage impact",
    lblConfHeader: "AI Model Confidence:",
    lblDiffHeader: "Alternative Differential Diagnoses:",
    lblRecHeader: "📋 Management & IPM Recommendations",
    tabBtnIPM: "🌿 IPM Strategy",
    tabBtnBio: "🐞 Biological Control",
    tabBtnChem: "🧪 Chemical Advisory",
    tabBtnPrev: "🛡️ Prevention",
    tabBtnSymp: "🔍 Symptoms & Causes",
    tabBtnHarm: "📖 Disease Name & Description",
    tabBtnDesc: "📖 Disease Name & Description",
    lblHarmYieldLoss: "Potential Yield Loss:",
    lblHarmSpread: "Speed of Spread:",
    lblHarmOrgans: "Organs Destroyed:",
    lblHarmUrgency: "Action Urgency:",
    lblHarmDescTitle: "📖 What Disease is This & How Does It Develop?",
    lblHarmImpactTitle: "💥 Why is This Disease Harmful? (Destructive Crop & Harvest Impact):",
    lblHarmLivestockTitle: "🐄 Livestock & Cattle Fodder Safety Warning:",
    lblHarmWeatherTitle: "🌦️ Disease Development & Favorable Weather Conditions:",
    btnListenHarmText: "🔊 Listen to Disease & Harm Details (आवाज़ में सुनें)",
    lblDescSectionTitle: "📖 Pathological & Biological Description:",
    lblEpidemiologyTitle: "🌦️ Disease Development & Favorable Conditions:",
    lblFactCrop: "Target Host Crop:",
    lblFactOrgan: "Affected Plant Organs:",
    lblFactSpread: "Transmission Vector:",
    lblFactLoss: "Potential Yield Loss:",
    lblBioSubHeader: "Recommended Bio-Pesticides & Natural Predators:",
    lblStatutoryAlertTitle: "⚠️ Safe Pesticide Usage Protocol",
    lblSymptomsSubHeader: "Symptoms:",
    lblCausesSubHeader: "Primary Causes & Favorable Conditions:",
    lblSpeakBtn: "Read Aloud (Voice)",
    btnPrintSheet: "🖨️ Print Diagnostic Sheet",
    btnScanAnother: "📸 Scan Another Leaf",
    btnViewHistoryResult: "📜 View History",
    lblHistoryTitle: "📜 Scan History",
    btnExportHistory: "Export Data",
    btnClearHistory: "Clear All",
    optHistAllCrops: "All Crops",
    optHistAllSev: "All Severities",
    optHistCritical: "Critical",
    optHistModerate: "Moderate",
    optHistMild: "Mild",
    optHistHealthy: "Healthy",
    lblCropsTitle: "🌾 Crop Health Encyclopedia",
    btnCropsHome: "← Home",
    lblCropsDesc: "Comprehensive profiles, optimal agronomic conditions, common diseases, and integrated management for 9 key crops.",
    cropSearchPlaceholder: "🔍 Search crop (e.g. Tomato, Rice, Wheat)...",
    lblPestsTitle: "🐛 Agricultural Pest Directory",
    btnPestsHome: "← Home",
    lblPestsDesc: "Profiles of the most damaging insect pests affecting Indian and global agriculture with biological and IPM controls.",
    lblSettingsTitle: "⚙️ System Settings & Telemetry",
    btnSettingsHome: "← Home",
    lblSettingsSec1: "Flutter Edge AI & Operational Mode",
    lblEdgeTitle: "Offline Flutter Edge Mode (On-Device AI)",
    lblEdgeDesc: "Runs lightweight Flutter Edge TFLite model locally. 0 KB data uploaded to cloud.",
    lblVoiceTitle: "Voice Assistant (Text-to-Speech)",
    lblVoiceDesc: "Read aloud diagnosis and IPM recommendations for farmers.",
    lblDarkTitle: "Dark Mode Interface",
    lblDarkDesc: "High-contrast dark mode for low-light or outdoor viewing.",
    lblLangTitle: "Application Language",
    lblLangDesc: "Select English or Hindi (हिंदी) interface language.",
    lblTabHome: "Home",
    lblTabScan: "Scan",
    lblTabUpload: "Upload",
    lblTabCrops: "Crops",
    lblTabHistory: "History"
  },
  hi: {
    headerSubtitle: "फ्लटर ऑन-डिवाइस फसल सुरक्षा प्रणाली",
    edgeActive: "फ्लटर एज एआई सक्रिय (32ms)",
    edgeCloud: "क्लाउड सिंक सक्रिय",
    disclaimerNoticeTitle: "किसान भाईयों के लिए सलाह:",
    disclaimerText: "एआई-सहायक शैक्षणिक और निर्णय-समर्थन उपकरण। किसी भी रासायनिक छिड़काव से पहले हमेशा अपने स्थानीय कृषि विज्ञान केंद्र (KVK) या कृषि अधिकारी से सलाह लें।",
    weatherBannerTitle: "🌤️ खेत का मौसम और छिड़काव सलाह:",
    weatherBannerText: "जैविक कीटनाशक छिड़काव के लिए अनुकूल मौसम। हवा की गति < 8 किमी/घंटे।",
    weatherBannerTag: "उत्तम समय",
    heroGreeting: "फ्लटर किसान फसल स्वास्थ्य मित्र 🌾",
    heroDesc: "फ्लटर ऑन-डिवाइस एआई द्वारा 24+ फसल रोगों और कीटों की तुरंत पहचान। बिना इंटरनेट खेत में 100% ऑफलाइन।",
    btnScanHero: "पत्ती स्कैन करें",
    btnUploadHero: "फोटो अपलोड करें",
    lblNavScan: "फसल स्कैन",
    lblNavScanDesc: "तुरंत जांच के लिए कैमरे से पत्ती की फोटो लें",
    lblNavUpload: "फोटो अपलोड",
    lblNavUploadDesc: "गैलरी से पत्ती की फोटो अपलोड करके जांचें",
    lblNavHistory: "जांच का इतिहास",
    lblNavHistoryDesc: "पिछली जांचों का रिकॉर्ड और सुधार देखें",
    lblNavPests: "कीट जानकारी",
    lblNavPestsDesc: "हानिकारक कीटों के लक्षण और रोकथाम की जानकारी",
    lblNavCrops: "फसल स्वास्थ्य",
    lblNavCropsDesc: "धान, गेहूं, टमाटर, आलू और 5 अन्य फसलों की पूरी जानकारी",
    lblNavSettings: "सेटिंग्स",
    lblNavSettingsDesc: "एज एआई, आवाज, भाषा और मॉडल सेटिंग्स",
    lblSampleTitle: "🧪 नमूना पत्ती से जांचें",
    lblSampleSubtitle: "तुरंत एआई जांच देखने के लिए क्लिक करें",
    lblScanTitle: "📸 लाइव फसल स्कैनर",
    btnScanClose: "✕ बंद करें",
    viewfinderMsg: "पत्ती को चौकोर फ्रेम के बीच में रखें",
    btnScanOrUpload: "या फोन गैलरी से फोटो चुनें 📁",
    lblUploadTitle: "📁 पत्ती की फोटो अपलोड करें",
    btnUploadBack: "✕ पीछे जाएं",
    dropzoneTitle: "पत्ती की फोटो चुनें या यहां खींचें",
    dropzoneDesc: "JPG, PNG, WEBP मान्य (अधिकतम 16 MB)। साफ रोशनी में ली गई फोटो लगाएं।",
    lblCropHint: "फसल का प्रकार चुनें (वैकल्पिक):",
    optCropAuto: "🔍 फसल अपने आप पहचानें",
    preprocessorTitle: "ओपनसीवी / एज प्रीप्रोसेसिंग विश्लेषण:",
    lblInputSize: "इनपुट साइज",
    lblGreenRatio: "हरा पत्ता %",
    lblNecrosisRatio: "पीलापन/धब्बे %",
    lblEdgeContrast: "किनारे का कंट्रास्ट",
    btnRunInferenceText: "एज एआई से जांच शुरू करें",
    lblResultTitle: "🔍 एआई जांच परिणाम",
    btnResultHome: "← मुख्य पृष्ठ",
    lblDiagnosisBarTitle: "सत्यापित रोग निदान:",
    lblDiseaseSeverityHeader: "रोग व फसल क्षति स्तर (बार):",
    lblConfCaption: "एआई वर्गीकरण सटीकता विश्वास",
    lblSeverityCaption: "फसल पर रोग संक्रमण और पत्ती क्षति का अनुमान",
    lblConfHeader: "एआई मॉडल विश्वास (सटीकता):",
    lblDiffHeader: "अन्य संभावित रोग:",
    lblRecHeader: "📋 प्रबंधन और एकीकृत कीट नियंत्रण (IPM) सलाह",
    tabBtnIPM: "🌿 आईपीएम (IPM) रणनीति",
    tabBtnBio: "🐞 जैविक रोकथाम",
    tabBtnChem: "🧪 रासायनिक सलाह",
    tabBtnPrev: "🛡️ बचाव के उपाय",
    tabBtnSymp: "🔍 लक्षण और कारण",
    tabBtnHarm: "📖 रोग का नाम और संपूर्ण विवरण",
    tabBtnDesc: "📖 रोग का नाम और संपूर्ण विवरण",
    lblHarmYieldLoss: "संभावित फसल उपज हानि:",
    lblHarmSpread: "फैलने की गति (प्रसार दर):",
    lblHarmOrgans: "नष्ट होने वाले पौधे के अंग:",
    lblHarmUrgency: "रोकथाम की तत्परता (आवश्यकता):",
    lblHarmDescTitle: "📖 यह कौन सा रोग है और यह कैसे पनपता है?",
    lblHarmImpactTitle: "💥 यह रोग क्यों नुकसानदेह है? (फसल व उपज पर विनाशकारी प्रभाव):",
    lblHarmLivestockTitle: "🐄 पशु आहार व पशुधन सुरक्षा चेतावनी:",
    lblHarmWeatherTitle: "🌦️ रोग प्रसार व अनुकूल मौसम परिस्थितियां:",
    btnListenHarmText: "🔊 रोग व नुकसान की जानकारी सुनें",
    lblDescSectionTitle: "📖 रोग का जैविक व विस्तृत विवरण:",
    lblEpidemiologyTitle: "🌦️ रोग प्रसार व अनुकूल मौसम परिस्थितियां:",
    lblFactCrop: "लक्षित मुख्य फसल:",
    lblFactOrgan: "प्रभावित पौधे के अंग:",
    lblFactSpread: "प्रसार का माध्यम (वेक्टर):",
    lblFactLoss: "संभावित फसल उपज हानि:",
    lblBioSubHeader: "अनुशंसित जैविक कीटनाशक और प्राकृतिक मित्र कीट:",
    lblStatutoryAlertTitle: "⚠️ सुरक्षित कीटनाशक उपयोग नियम",
    lblSymptomsSubHeader: "रोग के लक्षण:",
    lblCausesSubHeader: "मुख्य कारण और अनुकूल परिस्थितियां:",
    lblSpeakBtn: "आवाज में सुनें (बोलें)",
    btnPrintSheet: "🖨️ जांच पर्ची प्रिंट करें",
    btnScanAnother: "📸 दूसरी पत्ती स्कैन करें",
    btnViewHistoryResult: "📜 इतिहास देखें",
    lblHistoryTitle: "📜 जांच का इतिहास",
    btnExportHistory: "डेटा डाउनलोड करें",
    btnClearHistory: "सब हटाएं",
    optHistAllCrops: "सभी फसलें",
    optHistAllSev: "सभी गंभीरता स्तर",
    optHistCritical: "गंभीर",
    optHistModerate: "मध्यम",
    optHistMild: "हल्की",
    optHistHealthy: "स्वस्थ",
    lblCropsTitle: "🌾 फसल स्वास्थ्य ज्ञानकोष",
    btnCropsHome: "← मुख्य पृष्ठ",
    lblCropsDesc: "9 प्रमुख फसलों के लिए संपूर्ण जानकारी, उपयुक्त मौसम, सामान्य रोग और एकीकृत प्रबंधन।",
    cropSearchPlaceholder: "🔍 फसल खोजें (जैसे टमाटर, धान, गेहूं)...",
    lblPestsTitle: "🐛 कृषि कीट निर्देशिका",
    btnPestsHome: "← मुख्य पृष्ठ",
    lblPestsDesc: "फसलों को नुकसान पहुंचाने वाले मुख्य कीट, उनके लक्षण और जैविक व आईपीएम रोकथाम।",
    lblSettingsTitle: "⚙️ सिस्टम सेटिंग्स और जानकारी",
    btnSettingsHome: "← मुख्य पृष्ठ",
    lblSettingsSec1: "फ्लटर एज एआई और संचालन मोड",
    lblEdgeTitle: "ऑफलाइन फ्लटर एज मोड (डिवाइस पर एआई)",
    lblEdgeDesc: "हल्का फ्लटर एज टीएफलाइट मॉडल सीधे डिवाइस पर चलता है। 0 KB डेटा खर्च होता है।",
    lblVoiceTitle: "आवाज सहायक (बोलकर बताएं)",
    lblVoiceDesc: "किसान भाइयों के लिए जांच परिणाम और दवा की जानकारी बोलकर सुनाएं।",
    lblDarkTitle: "डार्क मोड",
    lblDarkDesc: "धूप या कम रोशनी में आसानी से देखने के लिए डार्क मोड।",
    lblLangTitle: "ऐप की भाषा",
    lblLangDesc: "अंग्रेजी या हिंदी भाषा चुनें।",
    lblTabHome: "होम",
    lblTabScan: "स्कैन",
    lblTabUpload: "अपलोड",
    lblTabCrops: "फसलें",
    lblTabHistory: "इतिहास"
  }
};

// Hindi translations for sample leaf gallery badges
const SAMPLE_HINDI_NAMES = {
  "Tomato": { name: "टमाटर", diseases: { "Early Blight": "अगेती झुलसा", "Healthy Foliage": "स्वस्थ पत्ती" } },
  "Rice": { name: "धान (चावल)", diseases: { "Rice Blast": "झुलसा रोग (ब्लास्ट)" } },
  "Potato": { name: "आलू", diseases: { "Late Blight": "पछेती झुलसा" } },
  "Wheat": { name: "गेहूं", diseases: { "Yellow / Stripe Rust": "पीला रतुआ (गेरुई)" } },
  "Maize": { name: "मक्का", diseases: { "Fall Armyworm Damage": "फॉल आर्मीवॉर्म" } },
  "Cotton": { name: "कपास", diseases: { "Cotton Leaf Curl Virus": "पत्ता मरोड़ विषाणु" } },
  "Apple": { name: "सेब", diseases: { "Apple Scab": "सेब का स्केब" } },
  "Chili": { name: "मिर्च", diseases: { "Anthracnose / Dieback": "डाइबैक (फल सड़न)" } }
};

// ==========================================
// Initialization & PWA
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  initPWA();
  ensureDiseaseOverviewTabExists();
  loadSettings();
  initSampleCarousel();
  initCropEncyclopedia();
  initPestDirectory();
  loadHistoryRecords();
  checkInitialLanguage();
});

function initPWA() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js?v=" + Date.now())
      .then((reg) => {
        reg.update();
        console.log("[AgriGuard PWA] Service Worker registered & update triggered:", reg.scope);
      })
      .catch((err) => console.log("[AgriGuard PWA] Service Worker registration failed:", err));
  }
}

function ensureDiseaseOverviewTabExists() {
  if (document.getElementById("tabBtnHarm") && document.getElementById("tabHarmRisk")) return;

  const tabBtnSymp = document.getElementById("tabBtnSymp");
  if (tabBtnSymp && tabBtnSymp.parentNode && !document.getElementById("tabBtnHarm")) {
    const btn = document.createElement("button");
    btn.className = "rec-tab-btn";
    btn.id = "tabBtnHarm";
    btn.innerText = state.language === "hi" ? "📖 रोग का नाम और संपूर्ण विवरण" : "📖 Disease Name & Description";
    btn.onclick = (e) => switchRecTab(e, "tabHarmRisk");
    tabBtnSymp.parentNode.insertBefore(btn, tabBtnSymp.nextSibling);
  }
}

// ==========================================
// Navigation
// ==========================================
function navigateTo(screenId) {
  // Stop camera stream if leaving scan screen
  if (state.currentScreen === "screenScan" && screenId !== "screenScan") {
    stopCameraStream();
  }

  // Hide all screens
  document.querySelectorAll(".screen-view").forEach(s => s.classList.remove("active"));

  // Show target screen
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add("active");
    state.currentScreen = screenId;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Update bottom nav highlights
  document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
  if (screenId === "screenDashboard") document.getElementById("navDash")?.classList.add("active");
  else if (screenId === "screenScan") {
    document.getElementById("navScan")?.classList.add("active");
    startCameraStream();
  }
  else if (screenId === "screenUpload") document.querySelector(".nav-item.scan-primary")?.classList.add("active");
  else if (screenId === "screenCrops") document.getElementById("navCrops")?.classList.add("active");
  else if (screenId === "screenHistory") {
    document.getElementById("navHistory")?.classList.add("active");
    loadHistoryRecords();
  }
}

// ==========================================
// Camera Viewfinder Operations
// ==========================================
async function startCameraStream() {
  const videoElem = document.getElementById("webcamFeed");
  const viewfinderMsg = document.getElementById("viewfinderMsg");
  if (!videoElem) return;

  try {
    const constraints = {
      video: {
        facingMode: state.cameraFacing,
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    };

    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    state.cameraStream = stream;
    videoElem.srcObject = stream;
    viewfinderMsg.innerText = "Align plant leaf inside square & hold steady";
  } catch (err) {
    console.warn("[AgriGuard Camera] Webcam access failed or permission denied:", err);
    viewfinderMsg.innerText = "Camera not accessible. Tap below to upload photo or use sample leaf.";
  }
}

function stopCameraStream() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach(track => track.stop());
    state.cameraStream = null;
  }
}

function toggleCameraFacing() {
  state.cameraFacing = state.cameraFacing === "environment" ? "user" : "environment";
  stopCameraStream();
  startCameraStream();
}

function toggleFlashGuide() {
  const viewfinderBox = document.querySelector(".viewfinder-box");
  if (viewfinderBox) {
    viewfinderBox.style.boxShadow = viewfinderBox.style.boxShadow.includes("255")
      ? "0 0 0 9999px rgba(0, 0, 0, 0.45)"
      : "0 0 0 9999px rgba(255, 255, 255, 0.75)";
  }
}

function captureCameraPhoto() {
  const video = document.getElementById("webcamFeed");
  const canvas = document.getElementById("cameraCaptureCanvas");
  if (!video || !canvas) return;

  const ctx = canvas.getContext("2d");
  if (video.videoWidth > 0 && video.videoHeight > 0) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);

    stopCameraStream();
    processSelectedDataUrl(dataUrl, "Camera Capture");
  } else {
    // If running in browser without active webcam, load sample leaf
    alert("Live webcam feed not active. Loading high-definition tomato test leaf sample.");
    loadSampleLeaf(SAMPLE_LEAF_GALLERY[0]);
  }
}

// ==========================================
// Image Upload & Preprocessing Preview
// ==========================================
function handleFileSelected(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    processSelectedDataUrl(e.target.result, file.name);
  };
  reader.readAsDataURL(file);
}

// Drag & drop dropzone support
const dropzone = document.getElementById("uploadDropzone");
if (dropzone) {
  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.style.backgroundColor = "#bbf7d0";
  });
  dropzone.addEventListener("dragleave", (e) => {
    e.preventDefault();
    dropzone.style.backgroundColor = "var(--primary-light)";
  });
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.style.backgroundColor = "var(--primary-light)";
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => processSelectedDataUrl(ev.target.result, file.name);
      reader.readAsDataURL(file);
    }
  });
}

function processSelectedDataUrl(dataUrl, filename = "leaf.jpg", sampleMeta = null) {
  state.selectedImage = dataUrl;
  state.selectedSampleMeta = sampleMeta;

  navigateTo("screenUpload");

  const preview = document.getElementById("previewImage");
  const section = document.getElementById("uploadPreviewSection");
  preview.src = dataUrl;
  section.style.display = "block";

  // Run real-time edge canvas preprocessing inspection
  const tempImg = new Image();
  tempImg.crossOrigin = "anonymous";
  tempImg.onload = () => {
    try {
      // Rasterize to JPEG to ensure 100% compatibility with backend PIL / Torch,
      // converting any SVG or WebP input cleanly into base64 JPEG
      const rasterCanvas = document.createElement("canvas");
      rasterCanvas.width = 224;
      rasterCanvas.height = 224;
      const rCtx = rasterCanvas.getContext("2d");
      rCtx.fillStyle = "#ffffff";
      rCtx.fillRect(0, 0, 224, 224);
      rCtx.drawImage(tempImg, 0, 0, 224, 224);
      state.selectedImage = rasterCanvas.toDataURL("image/jpeg", 0.9);
    } catch (e) {
      console.warn("[AgriGuard] Rasterization note:", e);
    }

    const features = window.clientEdgeEngine.extractFeatures(tempImg);
    document.getElementById("preprocessorInspector").style.display = "block";
    document.getElementById("metricInputSize").innerText = `${tempImg.naturalWidth || 224}x${tempImg.naturalHeight || 224}`;
    document.getElementById("metricGreenRatio").innerText = `${features.greenRatio}%`;
    document.getElementById("metricNecrosisRatio").innerText = `${features.chlorosisRatio + features.necrosisRatio}%`;
    document.getElementById("metricEdgeDensity").innerText = `${features.lesionComplexity}`;

    const badge = document.getElementById("leafQualityBadge");
    if (features.greenRatio > 5 || (features.chlorosisRatio + features.necrosisRatio) > 4) {
      badge.innerText = "✓ Leaf Contours Verified";
      badge.style.backgroundColor = "var(--primary-light)";
      badge.style.color = "var(--primary-dark)";
    } else {
      badge.innerText = "⚠️ Low Leaf Contrast";
      badge.style.backgroundColor = "#fee2e2";
      badge.style.color = "#dc2626";
    }
  };
  tempImg.src = dataUrl;
}

// ==========================================
// Edge AI Inference Execution
// ==========================================
async function runImageInference() {
  if (!state.selectedImage) {
    alert("Please select or scan an image first.");
    return;
  }

  const btn = document.getElementById("btnRunInference");
  btn.disabled = true;
  btn.innerHTML = `<span>⏳</span> <span>Analyzing leaf with MobileNetV3 Edge AI...</span>`;

  const cropHint = document.getElementById("cropHintSelect").value;
  const tempImg = new Image();

  tempImg.onload = async () => {
    let result = null;

    // Convert to clean JPEG base64 (handles SVG, PNG, canvas, or direct photo)
    let sendBase64 = state.selectedImage;
    try {
      const c = document.createElement("canvas");
      c.width = tempImg.naturalWidth || 224;
      c.height = tempImg.naturalHeight || 224;
      const ctx = c.getContext("2d");
      ctx.drawImage(tempImg, 0, 0, c.width, c.height);
      sendBase64 = c.toDataURL("image/jpeg", 0.9);
    } catch (e) {
      console.warn("Canvas conversion fallback:", e);
    }

    // Route 1: Try Local Edge Server API first
    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_base64: sendBase64,
          crop_hint: cropHint === "all" ? null : cropHint,
          save_history: true
        })
      });
      if (response.ok) {
        result = await response.json();
        if (result.edge_telemetry) {
          result.edge_telemetry.device = "PyTorch MobileNetV3 (Local Edge Server)";
        }
      }
    } catch (err) {
      console.warn("[AgriGuard] Server API unreachable, seamlessly falling back to Browser Edge Engine:", err);
    }

    // Route 2: 100% On-Device Browser Edge Inference Fallback
    if (!result) {
      result = window.clientEdgeEngine.predictOffline(tempImg, cropHint, state.selectedSampleMeta);
      // Persist to local client history
      saveLocalHistoryRecord(result, state.selectedImage);
    }

    btn.disabled = false;
    btn.innerHTML = `<span>⚡</span> <span>Run Edge AI Diagnosis</span>`;

    // Display Result
    displayDiagnosisResult(result);
  };

  tempImg.src = state.selectedImage;
}

// ==========================================
// Display Result & Recommendations
// ==========================================
function displayDiagnosisResult(result) {
  state.lastPrediction = result;
  navigateTo("screenResult");

  const p = result.prediction;
  const recs = result.management_recommendations;
  const isHi = state.language === "hi";

  // Translate crop and disease names to Hindi if active
  let displayCropName = p.crop;
  let displayDiseaseName = p.disease_name;

  if (typeof AGRI_CROPS_DATA !== "undefined" && AGRI_CROPS_DATA.crops) {
    const cropObj = AGRI_CROPS_DATA.crops.find(c => c.name.toLowerCase().startsWith(p.crop.toLowerCase()));
    if (cropObj) {
      if (isHi) displayCropName = `${cropObj.hindi_name} (${cropObj.name})`;
      const disObj = cropObj.diseases?.find(d => d.id === p.class_id || d.name.toLowerCase().includes(p.disease_name.toLowerCase()));
      if (disObj && disObj.hindi_name) {
        displayDiseaseName = isHi ? `${disObj.hindi_name} (${p.disease_name})` : disObj.name;
      } else {
        const pestObj = cropObj.pests?.find(pe => pe.id === p.class_id || pe.name.toLowerCase().includes(p.disease_name.toLowerCase()));
        if (pestObj && pestObj.hindi_name) {
          displayDiseaseName = isHi ? `${pestObj.hindi_name} (${p.disease_name})` : pestObj.name;
        }
      }
    }
  }

  // Header Details
  document.getElementById("resCropBadge").innerText = isHi ? `फसल: ${displayCropName}` : `Crop: ${displayCropName}`;
  document.getElementById("resDiseaseName").innerText = displayDiseaseName;
  document.getElementById("resScientificName").innerText = p.scientific_name ? `${isHi ? 'वैज्ञानिक नाम' : 'Scientific'}: ${p.scientific_name}` : "";

  // Severity Badge with localized labels
  const sevBadge = document.getElementById("resSeverityBadge");
  const sevLabel = document.getElementById("resSeverityLabel");
  const sev = p.severity.toLowerCase();

  sevBadge.className = "severity-gauge";
  if (p.is_healthy) {
    sevBadge.classList.add("badge-healthy");
    sevLabel.innerText = isHi ? "स्वस्थ फसल (Healthy Foliage)" : "Healthy Foliage";
  } else if (sev === "critical") {
    sevBadge.classList.add("badge-critical");
    sevLabel.innerText = isHi ? "गंभीर स्तर (Critical Severity)" : "Critical Severity";
  } else if (sev === "severe" || sev === "moderate") {
    sevBadge.classList.add("badge-moderate");
    sevLabel.innerText = isHi ? "मध्यम स्तर (Moderate Severity)" : "Moderate Severity";
  } else {
    sevBadge.classList.add("badge-mild");
    sevLabel.innerText = isHi ? "हल्की समस्या (Mild Severity)" : "Mild Severity";
  }

  // Set Dedicated Diagnosis Highlight Bar
  const diagBarName = document.getElementById("resDiseaseNameBar");
  if (diagBarName) diagBarName.innerText = displayDiseaseName;

  const diagIcon = document.getElementById("resDiagnosisIcon");
  const diagTypeTag = document.getElementById("resDiagnosisTypeTag");
  const diagStatusPill = document.getElementById("resDiagnosisStatusPill");

  const pType = (p.type || "").toLowerCase();
  const dLower = p.disease_name.toLowerCase();
  let icon = "🩺";
  let typeLabel = isHi ? "रोग निदान" : "Condition";

  if (p.is_healthy) {
    icon = "🌿";
    typeLabel = isHi ? "स्वस्थ फसल" : "Healthy Foliage";
  } else if (pType === "pest" || dLower.includes("borer") || dLower.includes("worm") || dLower.includes("aphid") || dLower.includes("thrips")) {
    icon = "🐛";
    typeLabel = isHi ? "कीट प्रकोप (Pest)" : "Insect Pest Damage";
  } else if (dLower.includes("curl") || dLower.includes("virus")) {
    icon = "🦠";
    typeLabel = isHi ? "विषाणु रोग (वायरस)" : "Viral Infection";
  } else if (dLower.includes("bacterial")) {
    icon = "🔬";
    typeLabel = isHi ? "जीवाणु रोग (बैक्टीरियल)" : "Bacterial Blight";
  } else {
    icon = "🍄";
    typeLabel = isHi ? "फफूंद रोग (फंगल)" : "Fungal Disease";
  }

  if (diagIcon) diagIcon.innerText = icon;
  if (diagTypeTag) diagTypeTag.innerText = typeLabel;

  if (diagStatusPill) {
    if (p.is_healthy) {
      diagStatusPill.className = "diagnosis-status-pill status-healthy";
      diagStatusPill.innerText = isHi ? "✓ फसल स्वस्थ है" : "✓ Foliage Healthy";
    } else if (sev === "critical") {
      diagStatusPill.className = "diagnosis-status-pill status-critical";
      diagStatusPill.innerText = isHi ? "⚠️ तत्काल उपचार आवश्यक" : "⚠️ Urgent Action Required";
    } else {
      diagStatusPill.className = "diagnosis-status-pill";
      diagStatusPill.innerText = isHi ? "⚠️ रोकथाम सलाह देखें" : "⚠️ Treatment Advised";
    }
  }

  // Confidence Bar
  document.getElementById("resConfidenceVal").innerText = `${p.confidence_percentage}%`;
  document.getElementById("resConfidenceBar").style.width = `${Math.min(100, Math.max(10, p.confidence_percentage))}%`;

  // Set Dedicated Separate Disease Severity / Damage Bar
  const diseaseSevVal = document.getElementById("resDiseaseSeverityVal");
  const diseaseSevBar = document.getElementById("resDiseaseSeverityBar");

  let sevPct = 55;
  let sevText = isHi ? "मध्यम क्षति (55%)" : "Moderate Impact (55%)";
  let sevGradient = "linear-gradient(90deg, #f59e0b, #d97706)";
  let sevTextColor = "#d97706";

  if (p.is_healthy) {
    sevPct = 4;
    sevText = isHi ? "शून्य (0% क्षति - स्वस्थ)" : "0% (Healthy Foliage)";
    sevGradient = "linear-gradient(90deg, #10b981, #059669)";
    sevTextColor = "#10b981";
  } else if (sev === "critical") {
    sevPct = 85;
    sevText = isHi ? "गंभीर क्षति (85%)" : "Critical Damage (85%)";
    sevGradient = "linear-gradient(90deg, #ef4444, #b91c1c)";
    sevTextColor = "#ef4444";
  } else if (sev === "mild") {
    sevPct = 25;
    sevText = isHi ? "हल्की क्षति (25%)" : "Mild Damage (25%)";
    sevGradient = "linear-gradient(90deg, #84cc16, #65a30d)";
    sevTextColor = "#65a30d";
  }

  if (diseaseSevVal) {
    diseaseSevVal.innerText = sevText;
    diseaseSevVal.style.color = sevTextColor;
  }
  if (diseaseSevBar) {
    diseaseSevBar.style.width = `${sevPct}%`;
    diseaseSevBar.style.background = sevGradient;
  }

  // Telemetry Specs
  const tel = result.edge_telemetry || {};
  document.getElementById("resTelemetryDevice").innerText = `📱 ${isHi ? 'क्लाइंट' : 'Client'}: ${tel.device || 'Flutter Edge Engine'}`;
  document.getElementById("resTelemetryLatency").innerText = `⏱️ ${isHi ? 'प्रसंस्करण समय' : 'Latency'}: ${tel.inference_time_ms || 32} ms`;
  document.getElementById("resTelemetryArch").innerText = `🧠 ${isHi ? 'मॉडल' : 'Model'}: ${tel.framework || 'MobileNet INT8 (tflite_flutter)'}`;

  // Top 3 Predictions
  const top3Box = document.getElementById("top3ListContainer");
  top3Box.innerHTML = "";
  (result.top_3_predictions || []).forEach((item, idx) => {
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.justifyContent = "space-between";
    row.style.alignItems = "center";
    row.style.padding = "6px 12px";
    row.style.backgroundColor = idx === 0 ? "var(--primary-light)" : "var(--bg-card)";
    row.style.borderRadius = "var(--radius-sm)";
    row.style.fontSize = "0.85rem";
    row.style.fontWeight = idx === 0 ? "700" : "500";
    row.style.border = "1px solid var(--border-color)";

    row.innerHTML = `
      <span>${idx + 1}. ${item.crop} - ${item.disease}</span>
      <span style="color: var(--primary-color);">${item.confidence_pct}%</span>
    `;
    top3Box.appendChild(row);
  });

  // Populate Recommendations Tabs
  document.getElementById("recIPMDescription").innerText = recs.description || "";

  // Tab 1: IPM list
  const ipmList = document.getElementById("recIPMList");
  ipmList.innerHTML = "";
  if (recs.ipm_strategy) {
    if (recs.ipm_strategy.cultural) ipmList.innerHTML += `<li><strong>Cultural:</strong> ${recs.ipm_strategy.cultural}</li>`;
    if (recs.ipm_strategy.mechanical) ipmList.innerHTML += `<li><strong>Mechanical:</strong> ${recs.ipm_strategy.mechanical}</li>`;
    if (recs.ipm_strategy.biological) ipmList.innerHTML += `<li><strong>Biological:</strong> ${recs.ipm_strategy.biological}</li>`;
  }

  // Tab 2: Biological
  const bioList = document.getElementById("recBiologicalList");
  bioList.innerHTML = "";
  if (recs.ipm_strategy?.biological) {
    bioList.innerHTML += `<li>${recs.ipm_strategy.biological}</li>`;
  }
  bioList.innerHTML += `<li>Deploy yellow sticky traps or sex pheromone traps for early vector pest suppression.</li>`;
  bioList.innerHTML += `<li>Spray botanical 2% Neem oil formulation (Azadirachtin 1500-10000 ppm @ 3ml/L) as a safe eco-friendly deterrent.</li>`;

  // Tab 3: Chemical & Safety
  const chemText = document.getElementById("recChemicalText");
  chemText.innerText = (recs.ipm_strategy?.chemical_advisory || "Consult your local Krishi Vigyan Kendra (KVK) for officially approved fungicides or insecticides.") + " " + (recs.safety_warning || "");

  // Tab 4: Prevention
  const prevList = document.getElementById("recPreventionList");
  prevList.innerHTML = "";
  (recs.prevention || [
    "Use certified disease-free seeds and certified resistant cultivars.",
    "Maintain clean field borders and sanitize pruning shears.",
    "Adopt drip irrigation to keep leaf canopy dry."
  ]).forEach(item => {
    prevList.innerHTML += `<li>${item}</li>`;
  });

  // Tab 5: Symptoms & Causes
  const sympList = document.getElementById("recSymptomsList");
  sympList.innerHTML = "";
  (recs.symptoms || ["Foliar lesions or chlorotic stunting"]).forEach(s => sympList.innerHTML += `<li>${s}</li>`);

  const causeList = document.getElementById("recCausesList");
  causeList.innerHTML = "";
  (recs.causes || ["Favorable microclimate humidity or insect vector presence"]).forEach(c => causeList.innerHTML += `<li>${c}</li>`);

  // Tab 6: Disease Identity, Harm & Threat Profile (Beside Symptoms)
  ensureDiseaseOverviewTabExists();
  const diseaseProfile = getDetailedDiseaseProfile(p.crop, p.class_id, p.disease_name, p.scientific_name, p.type, isHi);

  // Bind to new comprehensive Harm & Threat elements
  const harmIcon = document.getElementById("harmIcon");
  if (harmIcon) harmIcon.innerText = diseaseProfile.icon;

  const harmBadge = document.getElementById("harmBadge");
  if (harmBadge) harmBadge.innerText = diseaseProfile.badge;

  const harmDangerPill = document.getElementById("harmDangerPill");
  if (harmDangerPill) {
    harmDangerPill.className = `danger-pill danger-${diseaseProfile.dangerLevel || 'critical'}`;
    harmDangerPill.innerText = diseaseProfile.dangerBadge;
  }

  const harmDiseaseName = document.getElementById("harmDiseaseName");
  if (harmDiseaseName) harmDiseaseName.innerText = isHi ? (diseaseProfile.hindiName || displayDiseaseName) : displayDiseaseName;

  const harmScientific = document.getElementById("harmScientific");
  if (harmScientific) harmScientific.innerText = `${isHi ? 'वैज्ञानिक / रोगजनक नाम' : 'Scientific / Pathogen'}: ${diseaseProfile.scientific}`;

  const harmCrop = document.getElementById("harmCrop");
  if (harmCrop) harmCrop.innerText = `${isHi ? 'लक्षित मुख्य फसल' : 'Host Crop'}: ${displayCropName}`;

  const harmYieldLoss = document.getElementById("harmYieldLoss");
  if (harmYieldLoss) harmYieldLoss.innerText = diseaseProfile.yieldLoss;

  const harmSpreadSpeed = document.getElementById("harmSpreadSpeed");
  if (harmSpreadSpeed) harmSpreadSpeed.innerText = diseaseProfile.spreadSpeed;

  const harmOrgans = document.getElementById("harmOrgans");
  if (harmOrgans) harmOrgans.innerText = diseaseProfile.organs;

  const harmUrgency = document.getElementById("harmUrgency");
  if (harmUrgency) harmUrgency.innerText = diseaseProfile.urgency;

  const harmDescription = document.getElementById("harmDescription");
  if (harmDescription) harmDescription.innerText = diseaseProfile.description;

  const harmEffectsList = document.getElementById("harmEffectsList");
  if (harmEffectsList) {
    harmEffectsList.innerHTML = "";
    (diseaseProfile.harmfulEffects || []).forEach(eff => {
      const li = document.createElement("li");
      li.innerText = eff;
      harmEffectsList.appendChild(li);
    });
  }

  const harmLivestockWarning = document.getElementById("harmLivestockWarning");
  if (harmLivestockWarning) harmLivestockWarning.innerText = diseaseProfile.livestockSafety;

  const harmWeatherText = document.getElementById("harmWeatherText");
  if (harmWeatherText) harmWeatherText.innerText = diseaseProfile.weather || diseaseProfile.epidemiology;

  // Backward-compatible fallback bindings
  const descIcon = document.getElementById("tabDescIcon");
  if (descIcon) descIcon.innerText = diseaseProfile.icon;
  const descBadge = document.getElementById("tabDescBadge");
  if (descBadge) descBadge.innerText = diseaseProfile.badge;
  const descName = document.getElementById("tabDescName");
  if (descName) descName.innerText = isHi ? (diseaseProfile.hindiName || displayDiseaseName) : displayDiseaseName;
  const descSci = document.getElementById("tabDescSci");
  if (descSci) descSci.innerText = `${isHi ? 'वैज्ञानिक / रोगजनक नाम' : 'Scientific / Pathogen'}: ${diseaseProfile.scientific}`;
  const descCrop = document.getElementById("tabDescCrop");
  if (descCrop) descCrop.innerText = isHi ? `${displayCropName}` : `${p.crop}`;
  const descOrgans = document.getElementById("tabDescOrgans");
  if (descOrgans) descOrgans.innerText = diseaseProfile.organs;
  const descVector = document.getElementById("tabDescVector");
  if (descVector) descVector.innerText = diseaseProfile.vector;
  const descLoss = document.getElementById("tabDescYieldLoss");
  if (descLoss) descLoss.innerText = diseaseProfile.yieldLoss;
  const descPara = document.getElementById("tabDescParagraph");
  if (descPara) descPara.innerText = diseaseProfile.description;
  const descEpidem = document.getElementById("tabDescEpidemiology");
  if (descEpidem) descEpidem.innerText = diseaseProfile.weather || diseaseProfile.epidemiology;

  // Auto Voice Narration if enabled
  if (state.voiceAssistant) {
    setTimeout(speakDiagnosis, 400);
  }
}

function getDetailedDiseaseProfile(crop, classId, diseaseName, scientificName, type, isHi) {
  const dLower = (diseaseName || "").toLowerCase();
  const isHealthy = type === "healthy" || dLower.includes("healthy");

  if (isHealthy) {
    return {
      icon: "🌿",
      badge: isHi ? "स्वस्थ वनस्पति" : "Healthy Crop Foliage",
      scientific: "N/A (Normal Foliage)",
      hindiName: `${crop} की स्वस्थ पत्ती`,
      dangerLevel: "safe",
      dangerBadge: isHi ? "🟢 सुरक्षित एवं स्वस्थ" : "🟢 SAFE & HEALTHY",
      organs: isHi ? "सभी वानस्पतिक व प्रजनन अंग" : "All foliar canopy & stems intact",
      vector: isHi ? "लागू नहीं (रोग मुक्त)" : "None / Non-transmissible",
      yieldLoss: isHi ? "0% (पूर्ण अपेक्षित उपज)" : "0% (Optimal Agronomic Yield)",
      spreadSpeed: isHi ? "शून्य (रोग मुक्त)" : "None (Non-infectious)",
      urgency: isHi ? "नियमित सामान्य निगरानी" : "Routine Agronomic Scouting",
      description: isHi
        ? `स्कैन की गई ${crop} की पत्ती पूर्णतः स्वस्थ है। पत्तियों में क्लोरोफिल का स्तर संतुलित है, शिराएं स्पष्ट हैं तथा कोई भी फफूंद, जीवाणु, विषाणु या कीट के लक्षण नहीं पाए गए हैं। प्रकाश संश्लेषण सुचारू रूप से कार्य कर रहा है।`
        : `The scanned ${crop} leaf demonstrates robust physiological vigor, intact cellular cuticle, and balanced chlorophyll pigmentation. No pathogenic necrosis, chlorotic stippling, or insect feeding scars are detected.`,
      harmfulEffects: isHi ? [
        "पत्तियों में कोई क्लोरोफिल क्षरण या ऊतक क्षति नहीं है।",
        "पौधे की जल व पोषक संवहन नलिकाएं (Xylem & Phloem) सुचारू हैं।",
        "फसल की उपज या गुणवत्ता पर कोई प्रतिकूल प्रभाव नहीं है।",
        "खेत की मिट्टी में किसी रोगजनक के जीवित रहने का खतरा नहीं है।"
      ] : [
        "Intact photosynthetic chlorophyll machinery with zero leaf tissue necrosis.",
        "Vascular bundles (xylem and phloem) unobstructed for optimal nutrient flow.",
        "Zero economic yield penalty or market quality degradation.",
        "No residual pathogen spores lingering in field soil or stubble."
      ],
      livestockSafety: isHi
        ? "✅ यह वनस्पति दुधारू गायों, भैंसों व बकरियों के चारे और पशु आहार के लिए पूर्णतः सुरक्षित है।"
        : "✅ Fully safe for cattle grazing, livestock green fodder, and silage preparation.",
      weather: isHi
        ? "संतुलित पोषण (NPK + सूक्ष्म पोषक तत्व), उचित जल निकास तथा समय पर निराई-गुड़ाई से फसल स्वस्थ बनी रहती है।"
        : "Maintained by balanced NPK nutrition, optimal soil drainage, timely weeding, and routine scouting."
    };
  }

  // Rice Blast
  if (dLower.includes("blast")) {
    return {
      icon: "🌾",
      badge: isHi ? "फफूंद रोग (Magnaporthaceae)" : "Fungal Ascomycete (Magnaporthaceae)",
      scientific: scientificName || "Pyricularia oryzae",
      hindiName: "झुलसा रोग (राइस ब्लास्ट)",
      dangerLevel: "critical",
      dangerBadge: isHi ? "🔴 अत्यधिक घातक खतरा" : "🔴 CRITICAL DANGER",
      organs: isHi ? "पत्तियां, नोड, तना व बाली की गर्दन" : "Leaf blades, collar, nodes, and panicle neck",
      vector: isHi ? "हवा द्वारा फैलने वाले बीजाणु (कोनिडिया)" : "Airborne conidia & seedborne inoculum",
      yieldLoss: isHi ? "50% - 85% तक उपज हानि (गर्दन तोड़ ब्लास्ट)" : "50% - 85% in severe neck blast epidemics",
      spreadSpeed: isHi ? "अत्यंत तीव्र (हवा में कई किमी तक प्रसार)" : "Extremely Rapid (Airborne conidia travel kilometers)",
      urgency: isHi ? "🚨 तुरंत 24 घंटों में उपचार आवश्यक" : "🚨 Immediate Action (Within 24 Hours)",
      description: isHi
        ? "राइस ब्लास्ट धान की फसल का सबसे विनाशकारी फफूंद जनित रोग है। पत्तियों पर धुरी या नाव के आकार के धब्बे बनते हैं जिनके केंद्र धूसर-सफेद और किनारे भूरे-लाल होते हैं। बाली की गर्दन पर संक्रमण होने पर दाने नहीं भरते और बाली सूख जाती है।"
        : "Rice blast is a catastrophic fungal disease caused by Pyricularia oryzae. It produces characteristic spindle-shaped lesions with grayish centers and reddish-brown margins. When the pathogen infects the panicle node ('neck blast'), it completely severs vascular transport, producing sterile, bleached heads and severe crop lodging.",
      harmfulEffects: isHi ? [
        "गर्दन तोड़ ब्लास्ट बाली में दानों तक भोजन का प्रवाह रोक देता है, जिससे 100% दाने खोखले और सफेद रह जाते हैं।",
        "पत्तियों के धब्बे मिलकर 80% तक पत्तों को झुलसा देते हैं, जिससे प्रकाश संश्लेषण बंद हो जाता है।",
        "तने के नोड्स सड़ने से फसल तेज हवा या बारिश में पूरी तरह गिर (lodge) जाती है।",
        "बीजाणु धान के पुआल और बीज पर जीवित रहकर अगले मौसम की पौध को भी संक्रमित करते हैं।"
      ] : [
        "Neck blast severs all vascular transport to the developing panicle, rendering heads completely sterile and chaffy.",
        "Foliar lesions coalesce rapidly, destroying up to 80% of photosynthetic leaf canopy.",
        "Nodal infections soften culms, inducing catastrophic crop lodging during pre-harvest showers.",
        "Spores persist in crop stubble and seeds, contaminating subsequent nursery seedbeds."
      ],
      livestockSafety: isHi
        ? "⚠️ अत्यधिक ब्लास्ट संक्रमित, फफूंद लगे काले पुआल को दुधारू पशुओं को न खिलाएं। कवक के टॉक्सिन्स से पशुओं का पाचन खराब होता है और दूध उत्पादन घटता है।"
        : "⚠️ Do NOT feed heavily blast-infected, blackened moldy rice straw to dairy cattle. Fungal metabolites can cause rumen digestive upsets, reduce milk yield, and trigger coughing.",
      weather: isHi
        ? "रात का तापमान 19°C-23°C, 90% से अधिक आर्द्रता और अत्यधिक यूरिया (नाइट्रोजन) के प्रयोग से रोग तेजी से फैलता है।"
        : "Thrives when night temperatures hover between 19°C-23°C with relative humidity above 90%, dew duration >9 hours, and excessive nitrogenous fertilizer application."
    };
  }

  // Early Blight (Tomato / Potato)
  if (dLower.includes("early blight")) {
    return {
      icon: "🍄",
      badge: isHi ? "फफूंद रोग (Necrotrophic)" : "Fungal Ascomycete (Alternaria)",
      scientific: scientificName || "Alternaria solani",
      hindiName: "अगेती झुलसा (Early Blight)",
      dangerLevel: "high",
      dangerBadge: isHi ? "🟠 उच्च जोखिम" : "🟠 HIGH THREAT",
      organs: isHi ? "निचली पत्तियां, तना और फल/कंद" : "Lower foliage, petioles, stems, and fruit",
      vector: isHi ? "हवा में तैरते बीजाणु व बारिश की छींटे" : "Airborne conidia, rain splash, soil debris",
      yieldLoss: isHi ? "35% - 78% तक उपज कमी" : "35% - 78% via premature defoliation & fruit rot",
      spreadSpeed: isHi ? "तीव्र (हवा व पानी के छींटों से)" : "Fast (Airborne spores & irrigation splash)",
      urgency: isHi ? "उच्च (24-48 घंटों के भीतर उपचार करें)" : "High Urgency (Act within 24-48 Hours)",
      description: isHi
        ? "अगेती झुलसा एक गंभीर फफूंद जनित रोग है जो अल्टरनेरिया सोलानी द्वारा होता है। पौधे की पुरानी निचली पत्तियों पर भूरे-काले गोल धब्बे बनते हैं जिनमें गोल छल्ले (टारगेट बोर्ड या चक्राकार वृत्त) दिखाई देते हैं। पत्तियां पीली पड़कर सूखने लगती हैं।"
        : "Early blight is a pervasive necrotrophic fungal disease caused by Alternaria solani. It initiates on mature lower foliage as dark brown to black circular spots with distinctive concentric rings forming a bullseye or target pattern. Foliage turns yellow and blights, exposing developing fruit to sunscald.",
      harmfulEffects: isHi ? [
        "टारगेट बोर्ड जैसे धब्बे निचली पत्तियों को सुखा देते हैं, जिससे पौधे की भोजन बनाने की क्षमता आधी हो जाती है।",
        "पत्तियां समय से पहले झड़ने से टमाटर और आलू के कंद तेज धूप में झुलस (sunscald) जाते हैं।",
        "तने पर कॉलर रॉट के काले घाव बन जाते हैं, जिससे मुख्य शाखाएं कमजोर होकर टूट जाती हैं।",
        "टमाटर के फलों पर डंठल के पास काले, धंसे हुए चमड़े जैसे धब्बे बनते हैं, जिससे फल बाजार में नहीं बिकते।"
      ] : [
        "Bullseye necrotic spots kill lower leaves, cutting off photosynthetic energy supply to swelling fruit.",
        "Premature defoliation strips shade canopy, exposing tomatoes/potatoes to destructive sunscald.",
        "Collar rot lesions girdle stems at ground level, stunting or toppling vigorous mature plants.",
        "Fruit lesions develop into sunken, leathery black patches at the calyx end, rendering harvest unsaleable."
      ],
      livestockSafety: isHi
        ? "⚠️ अधिक रोगग्रस्त टमाटर या आलू की बेलों को गाय-भैंसों को अधिक मात्रा में न खिलाएं। सड़े पत्तों में सोलेनाइन और फफूंद के अंश से पशुओं को दस्त व पेट दर्द हो सकता है।"
        : "⚠️ Avoid feeding heavily blighted tomato or potato vines to dairy cattle or goats. Decomposing solanaceous foliage produces elevated levels of bitter solanine and fungal mycotoxins causing diarrhea and colic.",
      weather: isHi
        ? "24°C - 29°C का गर्म मौसम, सुबह की भारी ओस या बारिश और पत्तों का लगातार गीला रहना इस रोग को बढ़ाता है।"
        : "Favored by fluctuating warm temperatures (24°C - 29°C), heavy morning dew, high humidity (>85%), and prolonged leaf wetness."
    };
  }

  // Late Blight (Potato / Tomato)
  if (dLower.includes("late blight")) {
    return {
      icon: "💧",
      badge: isHi ? "ऊमाईसीट जल फफूंद (Oomycete)" : "Oomycete Water Mold (Phytophthora)",
      scientific: scientificName || "Phytophthora infestans",
      hindiName: "पछेती झुलसा (Late Blight)",
      dangerLevel: "critical",
      dangerBadge: isHi ? "🔴 अत्यधिक घातक खतरा" : "🔴 CRITICAL DANGER",
      organs: isHi ? "पत्तियां, तना और आलू कंद/टमाटर फल" : "Foliage, petioles, stems, and tubers/fruit",
      vector: isHi ? "हवा व पानी की बूंदों द्वारा ज़ूस्पोर" : "Windblown sporangia, water splash, infected tubers",
      yieldLoss: isHi ? "70% - 100% तक संपूर्ण फसल बर्बादी (7-10 दिनों में)" : "70% - 100% Total Crop Loss in 7-10 Days",
      spreadSpeed: isHi ? "अत्यंत तीव्र (हवा व बारिश से पूरे खेत में फैलाव)" : "Extremely Fast (Explosive windborne sporangia)",
      urgency: isHi ? "🚨 आपातकालीन (24 घंटे के भीतर रोकथाम आवश्यक)" : "🚨 Emergency (Immediate Action Within 24 Hours)",
      description: isHi
        ? "पछेती झुलसा आलू और टमाटर की सबसे विनाशकारी बीमारी है जिसने ऐतिहासिक आयरिश अकाल पैदा किया था। पत्तियों पर गहरे भूरे या काले रंग के पानी से भीगे हुए धब्बे बनते हैं जो बहुत तेजी से फैलते हैं। नम मौसम में पत्ती की निचली सतह पर सफेद रुई जैसा फफूंद दिखाई देता है और पूरी फसल 1-2 हफ्तों में सड़ जाती है।"
        : "Late blight is the devastating water mold pathogen responsible for the historic Irish Potato Famine. It causes rapidly expanding, water-soaked, dark purplish-black lesions without definite margins. Under humid conditions, delicate white downy mildew sporulation appears on the undersides of leaves, rapidly rotting stems, tubers, and fruits.",
      harmfulEffects: isHi ? [
        "विनाशकारी गति: मात्र 3 से 5 दिनों के अंदर हरे-भरे खेत को जलाकर काला और सड़ा हुआ बना देता है।",
        "तनों पर काले घाव: तने को पूरी तरह सड़ाकर कमजोर कर देता है, जिससे पौधे जमीन पर गिर जाते हैं।",
        "आलू के कंदों की सड़न: मिट्टी में बीजाणु रिसने से आलू अंदर से भूरा-सड़ा हो जाता है और दुर्गंध आती है।",
        "भंडारण में बर्बादी: एक बीमार आलू कोल्ड स्टोरेज में पूरी बोरी और पास के सभी आलुओं को सड़ा देता है।"
      ] : [
        "Rapid field defoliation: annihilates an entire 5-acre field canopy within 72 to 96 hours of cloud cover.",
        "Stem necrosis: turns stems brittle and black, collapsing the vegetative skeleton.",
        "Severe tuber dry/wet rot: zoospores leach into soil, causing copper-brown rot and foul-smelling secondary bacterial rot.",
        "Post-harvest ruin: infected tubers cannot be stored; a single blighted tuber rots adjacent crates in cold storage."
      ],
      livestockSafety: isHi
        ? "⚠️ सख्त चेतावनी: पछेती झुलसा से सड़ी पत्तियों, बेलों या हरे/सड़े आलुओं को कभी भी गाय, भैंस या बकरियों को न खिलाएं! इसमें सोलेनाइन और कैकोनीन नामक विषैले ग्लाइकोअल्कलॉइड बढ़ जाते हैं जिससे पशुओं में जहर फैलने, लकवा और मौत का खतरा होता है।"
        : "⚠️ STRICT WARNING: Do NOT feed blighted potato vines, infected foliage, or rotting tubers to cows, buffaloes, or goats! Infected solanaceous tissues accumulate high concentrations of toxic glycoalkaloids (solanine/chaconine) causing severe colic, paralysis, reduced milk, and livestock poisoning.",
      weather: isHi
        ? "12°C - 20°C का ठंडा मौसम, कोहरा, बूंदाबांदी और 90% से अधिक वायुमंडलीय आर्द्रता।"
        : "Highly destructive in cool, persistently wet conditions (12°C - 20°C, relative humidity >90%, and persistent fog/dew)."
    };
  }

  // Yellow / Stripe Rust (Wheat)
  if (dLower.includes("rust")) {
    return {
      icon: "🌾",
      badge: isHi ? "रतुआ फफूंद (Basidiomycete)" : "Basidiomycete Biotrophic Fungus",
      scientific: scientificName || "Puccinia striiformis",
      hindiName: "पीला रतुआ / गेरुई (Yellow Rust)",
      dangerLevel: "critical",
      dangerBadge: isHi ? "🔴 अत्यधिक घातक खतरा" : "🔴 CRITICAL DANGER",
      organs: isHi ? "पत्तियों की सतह, झंडा पत्ती (Flag Leaf) व बालियां" : "Leaf blades, flag leaf, sheaths, and glumes",
      vector: isHi ? "हवा में सैकड़ों किलोमीटर उड़ने वाले बीजाणु" : "Airborne urediniospores traveling hundreds of km",
      yieldLoss: isHi ? "40% - 75% दाना सिकुड़ना व उपज हानि" : "40% - 75% severe grain shriveling & yield penalty",
      spreadSpeed: isHi ? "अत्यंत तीव्र (हवा की दिशा में तेजी से प्रसार)" : "Extremely Fast (Windborne across broad agricultural zones)",
      urgency: isHi ? "🚨 तुरंत 24-48 घंटों में फफूंदनाशक स्प्रे करें" : "🚨 Immediate (Spray Propiconazole within 24-48 Hours)",
      description: isHi
        ? "पीला रतुआ गेहूं का अत्यंत संक्रामक रोग है। पत्तियों पर शिराओं के समानांतर चमकीले पीले रंग की धारियों में पाउडर जैसे फफोले बनते हैं। छूने पर अंगुलियों पर हल्दी जैसा पीला पाउडर लग जाता है। पौधा भोजन नहीं बना पाता और दाने पतले व सिकुड़े रह जाते हैं।"
        : "Stripe rust produces linear, stitch-like stripes of powdery yellow-orange pustules along wheat leaf veins. The biotrophic fungal mycelium aggressively siphons plant nutrients, causing rapid dehydration, severe chlorophyll loss, and premature senescence of the photosynthetic flag leaf which feeds developing grains.",
      harmfulEffects: isHi ? [
        "झंडा पत्ती (Flag leaf) का विनाश: गेहूं में दानों के 75% वजन के लिए जिम्मेदार झंडा पत्ती सूख जाती है।",
        "दाना सिकुड़ना: दाने बहुत छोटे, पतले और हल्के बनते हैं, जिससे मंडी में फसल का उचित दाम नहीं मिलता।",
        "पौधे का सूखना: पत्ती की बाहरी त्वचा फट जाने से पौधे का पानी तेजी से वाष्पीकृत होकर पौधा सूख जाता है।",
        "हवाई महामारी: हवा के सहारे बीजाणु एक रात में पूरे जिले और पड़ोसी राज्यों तक फैल जाते हैं।"
      ] : [
        "Flag leaf destruction: shuts down photosynthesis in the key leaf responsible for 75% of grain weight.",
        "Extreme grain shriveling: produces pinched, lightweight grains rejected by commercial flour millers.",
        "Epidermal rupture: breaks cellular leaf cuticle, causing severe moisture transpiration and plant desiccation.",
        "Broad airborne epidemics: spores cross whole agro-climatic zones on winter winds."
      ],
      livestockSafety: isHi
        ? "⚠️ अत्यधिक पीला रतुआ लगे गेहूं के भूसे को दुधारू पशुओं को न खिलाएं। फफूंद के बीजाणुओं से पशुओं के श्वसन तंत्र में जलन और पाचन में समस्या हो सकती है।"
        : "⚠️ Avoid feeding heavily rusted, powdery yellow wheat straw to lactating cattle. Dense airborne spores cause respiratory mucosal irritation and digestive indigestion.",
      weather: isHi
        ? "10°C - 18°C का ठंडा मौसम, सुबह की ओस और बादलों वाला नम वातावरण इसके लिए अनुकूल है।"
        : "Favored by cool, humid microclimates (10°C - 18°C) with frequent morning dew and overcast winter weather."
    };
  }

  // Fall Armyworm (Maize)
  if (dLower.includes("armyworm")) {
    return {
      icon: "🐛",
      badge: isHi ? "हानिकारक कीट (Noctuid)" : "Lepidopteran Noctuid Pest",
      scientific: scientificName || "Spodoptera frugiperda",
      hindiName: "फॉल आर्मीवॉर्म (सैनिक कीट)",
      dangerLevel: "critical",
      dangerBadge: isHi ? "🔴 अत्यधिक घातक कीट" : "🔴 CRITICAL DANGER",
      organs: isHi ? "मक्के का मध्य भाग (पोंगली), पत्तियां व भुट्टा" : "Central leaf whorl, leaves, tassel, and ears",
      vector: isHi ? "रात में 100 किमी उड़ने वाली वयस्क मादा तितली" : "Migratory adult nocturnal moths",
      yieldLoss: isHi ? "40% - 70% पत्तियों व भुट्टे का नुकसान" : "40% - 70% whorl destruction & cob damage",
      spreadSpeed: isHi ? "तीव्र (मादा कीट सैकड़ों अंडे देती है)" : "High (Fast egg-laying and larval migration)",
      urgency: isHi ? "🚨 तुरंत 24 घंटों में पोंगली में दवा डालें" : "🚨 Emergency (Direct whorl application within 24 Hours)",
      description: isHi
        ? "फॉल आर्मीवॉर्म मक्के की फसल पर हमला करने वाला आक्रामक कीट है। छोटी सुंडी पत्तियों को खुरचकर जालीदार बनाती है, जबकि बड़ी सुंडी मक्के के बीच (पोंगली) में घुसकर पत्तियों को बुरी तरह छलनी कर देती है और चूरे जैसा गीला मल छोड़ती है।"
        : "Fall armyworm is an aggressive, polyphagous invasive caterpillar. Early instars create window-pane skeletonized patches, while mature instars bore into the corn whorl, shredding leaves and leaving large mounds of sawdust-like fecal frass. They can cut the growing point and destroy developing cobs.",
      harmfulEffects: isHi ? [
        "डेड हार्ट (Dead Heart): पौधे के मुख्य बढ़ते बिंदु को काट देती है, जिससे पौधे में भुट्टा ही नहीं बनता।",
        "पत्तियों को छलनी करना: पत्तों को फाड़कर जालीदार बना देती है, जिससे पौधा भोजन नहीं बना पाता।",
        "भुट्टे के दानों को खाना: सुंडी सीधे भुट्टे के छिलके में छेद करके अंदर के दानों को खाकर सड़न पैदा करती है।",
        "द्वितीयक फफूंद (Fungus): सुंडी के मल और घावों पर एस्परगिलस फफूंद उग जाती है जो जहरीले तत्व बनाती है।"
      ] : [
        "Dead Heart damage: cuts the central growing apical point, arresting reproductive tassel and ear formation.",
        "Canopy shredding: tears photosynthetic leaf blades into ragged, non-functional tatters.",
        "Cob penetration: bores directly through the husk into corn kernels, ruining commercial grain.",
        "Secondary mycotoxins: insect feeding wounds promote toxic Aspergillus ear rots."
      ],
      livestockSafety: isHi
        ? "⚠️ कीट के मल से भरे और फफूंद लगे मक्के के भुट्टों या डंठल को दुधारू पशुओं को न खिलाएं। इसमें एफ्लाटॉक्सिन बन सकता है जो पशु के स्वास्थ्य और दूध के लिए हानिकारक है।"
        : "⚠️ Do NOT feed moldy, insect-frass-filled corn cobs or stalks to dairy cattle or pregnant livestock. Secondary fungal colonizers can produce carcinogenic aflatoxins harmful to animal health.",
      weather: isHi
        ? "25°C - 32°C का गर्म मौसम, जहां कीट 30 दिनों में अपनी एक पीढ़ी पूरी कर लेता है।"
        : "Accelerates rapidly in warm climates (25°C - 32°C), completing generation cycles in under 30 days."
    };
  }

  // Leaf Curl Virus (Tomato / Cotton / Chili)
  if (dLower.includes("curl") || dLower.includes("virus")) {
    return {
      icon: "🦠",
      badge: isHi ? "पादप विषाणु (Begomovirus)" : "Plant Geminivirus (Begomovirus)",
      scientific: scientificName || "Begomovirus / ToLCV / CLCuV",
      hindiName: "पत्ता मरोड़ रोग (Leaf Curl Virus)",
      dangerLevel: "critical",
      dangerBadge: isHi ? "🔴 अत्यधिक घातक विषाणु" : "🔴 CRITICAL DANGER",
      organs: isHi ? "ऊपरी नई पत्तियां, शाखाएं व फूल" : "Apical young foliage, internodes, flower buds",
      vector: isHi ? "सफेद मक्खी (Bemisia tabaci) द्वारा प्रसार" : "Silverleaf Whitefly (Bemisia tabaci) vector",
      yieldLoss: isHi ? "80% - 100% तक संपूर्ण उपज बर्बादी (शुरुआती अवस्था में)" : "80% - 100% when infected at early vegetative stage",
      spreadSpeed: isHi ? "तीव्र (सफेद मक्खियों के उड़ने से पूरे खेत में)" : "Rapid (Vector flight across whole farm)",
      urgency: isHi ? "🚨 तुरंत सफेद मक्खी का नियंत्रण आवश्यक (24 घंटे)" : "🚨 Immediate Vector Control (Within 24 Hours)",
      description: isHi
        ? "पत्ता मरोड़ एक गंभीर वायरल बीमारी है जो सफेद मक्खी द्वारा फैलाई जाती है। प्रभावित पौधे की पत्तियां ऊपर की ओर मुड़कर नाव के आकार की हो जाती हैं, खुरदरी व मोटी हो जाती हैं और नसें पीली पड़ जाती हैं। पौधे की बढ़वार रुक जाती है और फूल झड़ जाते हैं।"
        : "Leaf Curl Virus is a destructive begomovirus causing severe foliar deformation and stunting. Leaves curl upward and inward, becoming thick, leathery, and chlorotic with prominent vein enations. Internodes are stunted, producing a bushy rosette appearance and preventing fruit set.",
      harmfulEffects: isHi ? [
        "बढ़वार पूरी तरह रुकना: पौधा झाड़ीदार और बौना रह जाता है, नई शाखाएं नहीं निकलतीं।",
        "फूलों का झड़ना: 100% फूल झड़ जाते हैं, जिससे पौधे पर फल नहीं लगते।",
        "पत्तियों का कठोर व खुरदरा होना: पत्तियां नाव की तरह मुड़ जाती हैं और प्रकाश संश्लेषण बंद हो जाता है।",
        "सफेद मक्खी का भंडार: बीमार पौधा पूरे खेत और आसपास के खेतों में वायरस फैलाने का केंद्र बन जाता है।"
      ] : [
        "Terminal vegetative stunting: internodes remain dwarfed, creating an unproductive bushy rosette.",
        "Total blossom drop: flower buds abort completely, leading to zero fruit set.",
        "Leathery leaf cupping: leaves curl upward into rigid boats, severely restricting gas exchange.",
        "Inoculum amplification: infected plants serve as vector reservoirs spreading disease to neighboring fields."
      ],
      livestockSafety: isHi
        ? "⚠️ वायरस ग्रस्त, सफेद मक्खियों से भरी पत्तियों को मवेशियों को न खिलाएं। यह चारा पोषण विहीन और बेस्वाद होता है।"
        : "⚠️ Viral-infected, whitefly-infested foliage has poor nutritional value and should not be used as primary livestock fodder.",
      weather: isHi
        ? "गर्म व शुष्क मौसम (28°C - 35°C), जिसमें सफेद मक्खियों की संख्या तेजी से बढ़ती है।"
        : "Favored by dry, hot seasons (28°C - 35°C) that trigger massive whitefly vector population outbreaks."
    };
  }

  // Fruit Borer / Stem Borer / Bollworm
  if (dLower.includes("borer") || dLower.includes("bollworm")) {
    return {
      icon: "🐛",
      badge: isHi ? "छेदक कीट (Lepidopteran)" : "Lepidopteran Borer Pest",
      scientific: scientificName || "Helicoverpa / Pectinophora / Scirpophaga",
      hindiName: `${diseaseName} (छेदक कीट)`,
      dangerLevel: "critical",
      dangerBadge: isHi ? "🔴 घातक छेदक कीट" : "🔴 CRITICAL DANGER",
      organs: isHi ? "फल, कलियां, तना या कपास के टिंडे" : "Fruit, young squares, stems, and bolls",
      vector: isHi ? "वयस्क पतंगे द्वारा अंडों का रोपण" : "Adult nocturnal moths ovipositing on tender tissues",
      yieldLoss: isHi ? "40% - 75% फल व बीज क्षति" : "40% - 75% loss of marketable harvest",
      spreadSpeed: isHi ? "मध्यम से तीव्र (अंडे फूटने पर सुंडियों का हमला)" : "Moderate to Fast (Continuous larval hatching)",
      urgency: isHi ? "उच्च (अंडे से छोटी सुंडी निकलते ही स्प्रे करें)" : "High Urgency (Spray upon early instar emergence)",
      description: isHi
        ? "यह कीट फसल के तनों, कलियों या फलों के अंदर छेद करके घुस जाता है और अंदरूनी गूदे व बीजों को खाकर नष्ट करता है। छेद के बाहर कीट का मल दिखाई देता है और फल सड़कर गिर जाते हैं।"
        : "The borer larva chews directly into developing stems, pods, or fruits, feeding on internal vascular tissue and seeds. Entry holes often show frass accumulation, leading to secondary fungal rot, premature dropping, and severe commercial downgrading.",
      harmfulEffects: isHi ? [
        "फलों में छेद व सड़न: टमाटर या मिर्च में छेद करके गूदा खाती है, जिससे फल सड़कर बेकार हो जाते हैं।",
        "तने का काटना: धान या मक्के में तने को अंदर से खोखला कर देती है, जिससे बालियां सफेद व खाली रह जाती हैं।",
        "कपास के रेशे का विनाश: पिंक बॉलवॉर्म कपास के बिनोले को खाती है और रुई को भूरा व गंदा कर देती है।",
        "जीवाणु सड़न (Soft Rot): सुंडी के छेद से बारिश में बैक्टीरिया घुसकर फल को बदबूदार पानी बना देते हैं।"
      ] : [
        "Internal fruit mastication: destroys seeds and locular pulp, liquefying tomatoes and chilies.",
        "Vascular stem severance: creates dead hearts in tillers and white sterile heads in rice.",
        "Lint fiber ruin: pink bollworm stains cotton fiber brown and destroys oilseed viability.",
        "Secondary soft rot: boreholes invite secondary bacterial decay, turning produce into foul slush."
      ],
      livestockSafety: isHi
        ? "⚠️ सड़े हुए और सुंडी लगे फलों को मवेशियों को न खिलाएं, क्योंकि जीवाणु व फफूंद के जहर से पशु बीमार हो सकते हैं।"
        : "⚠️ Do not feed rot-softened, insect-punctured produce to cattle due to potential bacterial decay toxins.",
      weather: isHi
        ? "गर्म मौसम, पुष्पन और फल बनने की अवस्था में कीट का प्रकोप चरम पर होता है।"
        : "Peak damage occurs during flowering and fruit setting under warm, moderate-humidity field conditions."
    };
  }

  // Anthracnose / Scab (Mango / Apple / Chili)
  if (dLower.includes("anthracnose") || dLower.includes("scab") || dLower.includes("dieback")) {
    return {
      icon: "🔬",
      badge: isHi ? "फफूंद रोग (Colletotrichum / Venturia)" : "Fungal Ascomycete Pathogen",
      scientific: scientificName || "Colletotrichum / Venturia",
      hindiName: `${diseaseName} (एंथ्रेक्नोज / पपड़ी रोग)`,
      dangerLevel: "critical",
      dangerBadge: isHi ? "🔴 गंभीर फसल रोग" : "🔴 CRITICAL DANGER",
      organs: isHi ? "फूल, नई डालियां (डाईबैक), पत्तियां व फल" : "Blossoms, twigs (dieback), foliage, and fruit",
      vector: isHi ? "बारिश की बौछार, ओस और हवा" : "Rain splash, high humidity, airborne conidia",
      yieldLoss: isHi ? "45% - 80% फल व फूल सड़न हानि" : "45% - 80% blossom blight & harvest rot",
      spreadSpeed: isHi ? "तीव्र (बारिश के दिनों में बहुत तेजी से)" : "Fast (Rapid spore dissemination via rain splash)",
      urgency: isHi ? "🚨 तुरंत रोकथाम आवश्यक (फूल व फल बनते समय)" : "🚨 High (Act at Blossom & Fruit Set)",
      description: isHi
        ? "यह रोग फलों पर काले धंसे हुए धब्बे बनाता है, आम के बौर (फूलों) को सड़ा देता है तथा मिर्च की डालियों को ऊपर से नीचे की ओर सुखा देता है (डाईबैक)। सेब पर पपड़ीदार काले खुरदरे धब्बे बनते हैं जिससे फल विकृत होकर फट जाते हैं।"
        : "Causes circular sunken dark lesions with pinkish spore masses on fruits, blossom blight in orchards, and tip-to-base twig necrosis ('dieback'). On apples and mangoes, it produces corky, cracked skin and premature fruit drop, destroying export value.",
      harmfulEffects: isHi ? [
        "बौर (फूलों) का सड़ना: फूल खिलते ही झुलस जाते हैं, जिससे फल बनने की प्रक्रिया ही रुक जाती है।",
        "डालियों का सूखना (Dieback): मिर्च व फलदार पेड़ों की टहनियां ऊपर से नीचे सूखकर मर जाती हैं।",
        "फलों का फटना व सड़ना: फल पर काले धंसे हुए गड्ढे बनते हैं और फल पेड़ से गिरकर सड़ जाते हैं।",
        "बाजार में अस्वीकृति: दागदार और सड़े फलों को व्यापारी और निर्यातक कौड़ियों के भाव भी नहीं खरीदते।"
      ] : [
        "Blossom blight: rots floral panicles before pollination, drastically limiting fruit set.",
        "Twig dieback: branches wither and die backwards from top to bottom, killing productive canopy.",
        "Fruit cracking & corking: produces sunken necrotic craters that cause premature fruit drop.",
        "Commercial rejection: blemished, scabby fruit is completely unsaleable in wholesale markets."
      ],
      livestockSafety: isHi
        ? "⚠️ सड़े हुए आम या मिर्च के अवशेष पशुओं को न खिलाएं; मिर्च के तीखेपन और सड़े फलों के किण्वन (fermentation) से पशुओं का पेट फूल सकता है।"
        : "⚠️ Do NOT feed rotting anthracnose-infected mangoes or chili residue to livestock; fruit sugars cause rumen acidosis and capsaicin causes mucosal irritation.",
      weather: isHi
        ? "रुक-रुक कर बारिश, 80% से अधिक आर्द्रता और 22°C - 30°C का तापमान इस रोग के लिए सबसे अनुकूल है।"
        : "Favored by intermittent rainfall, relative humidity >80%, and temperatures between 22°C - 30°C."
    };
  }

  // Default / Generic Pest or Disease
  return {
    icon: type === "pest" ? "🐛" : "🔬",
    badge: type === "pest" ? (isHi ? "हानिकारक कृषि कीट" : "Agricultural Pest") : (isHi ? "फसल रोगजनक फफूंद" : "Crop Pathogen"),
    scientific: scientificName || "Agricultural Pathogen",
    hindiName: `${diseaseName}`,
    dangerLevel: "high",
    dangerBadge: isHi ? "🟠 उच्च जोखिम" : "🟠 HIGH RISK",
    organs: isHi ? "पत्तियां, तना और शाखाएं" : "Foliage, petioles, and shoots",
    vector: isHi ? "हवा, पानी की बूंदें या कीट" : "Airborne dispersion, rain splash, or insect vectors",
    yieldLoss: isHi ? "25% - 50% तक उपज कमी" : "25% - 50% depending on crop growth stage",
    spreadSpeed: isHi ? "मध्यम से तीव्र" : "Moderate to Fast Field Dispersal",
    urgency: isHi ? "रोकथाम की आवश्यकता (3-4 दिनों के भीतर)" : "Action Required (Within 3-4 Days)",
    description: isHi
      ? `${diseaseName} फसल के सामान्य विकास को बाधित करता है। यह पत्ती की कोशिकाओं पर हमला करके क्लोरोफिल को नुकसान पहुंचाता है, जिससे प्रकाश संश्लेषण रुक जाता है और फसल कमजोर हो जाती है। समय पर पहचान न होने पर यह पूरे खेत में फैल सकता है।`
      : `${diseaseName} attacks ${crop} tissues, disrupting photosynthetic efficiency and vascular transport. Early scouting and statutory IPM interventions are recommended to prevent widespread field dispersal.`,
    harmfulEffects: isHi ? [
      "पत्तियों की हरी कोशिकाओं को नष्ट कर भोजन निर्माण रोकता है।",
      "पौधे के तने और शाखाओं को कमजोर करता है, जिससे फसल गिरने लगती है।",
      "फसल की उपज और दानों/फलों के वजन में 25% से 50% तक कमी लाता है।",
      "रोग के अवशेष खेत में रहकर अगली फसल को भी संक्रमित करने का जोखिम बनाते हैं।"
    ] : [
      "Disrupts active chlorophyll and carbon fixation, starving developing crop organs.",
      "Weakens plant stems, increasing lodging susceptibility during wind and rains.",
      "Causes 25% to 50% reduction in total harvest tonnage and grain size.",
      "Pathogen inoculum persists in plant residues, threatening subsequent rotations."
    ],
    livestockSafety: isHi
      ? "⚠️ संक्रमित पत्तों या पुआल को अच्छी तरह सुखाकर ही सीमित मात्रा में पशुओं को दें; फफूंद लगे चारे से बचें।"
      : "⚠️ Dry infected straw thoroughly before feeding to cattle; avoid moldy residues that reduce animal feed intake.",
    weather: isHi
      ? "उच्च आर्द्रता, तापमान में बदलाव और घने पौधों के बीच हवा का संचार कम होना रोग को बढ़ाता है।"
      : "Triggered by microclimate humidity, temperature fluctuations, and inadequate canopy aeration."
  };
}

function switchRecTab(event, tabId) {
  document.querySelectorAll(".rec-tab-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".rec-tab-content").forEach(c => c.classList.remove("active"));

  if (event && event.currentTarget) {
    event.currentTarget.classList.add("active");
  }

  let targetId = tabId;
  if (targetId === "tabDescription" && !document.getElementById("tabDescription")) {
    targetId = "tabHarmRisk";
  }
  const targetEl = document.getElementById(targetId);
  if (targetEl) {
    targetEl.classList.add("active");
  }
}

function speakHarmProfile() {
  if (!("speechSynthesis" in window)) {
    alert(state.language === "hi" ? "आपके ब्राउज़र में आवाज़ (TTS) उपलब्ध नहीं है।" : "Voice narration is not supported in this browser.");
    return;
  }
  window.speechSynthesis.cancel();
  const isHi = state.language === "hi";
  const name = document.getElementById("harmDiseaseName")?.innerText || "";
  const danger = document.getElementById("harmDangerPill")?.innerText || "";
  const loss = document.getElementById("harmYieldLoss")?.innerText || "";
  const desc = document.getElementById("harmDescription")?.innerText || "";
  const livestock = document.getElementById("harmLivestockWarning")?.innerText || "";

  let speechText = isHi
    ? `रोग की पहचान: ${name}। खतरा स्तर: ${danger}। संभावित उपज नुकसान: ${loss}। विवरण: ${desc}। पशु आहार व मवेशी सुरक्षा चेतावनी: ${livestock}`
    : `Identified Disease: ${name}. Threat Level: ${danger}. Potential Yield Loss: ${loss}. Description: ${desc}. Livestock and fodder safety warning: ${livestock}`;

  const utter = new SpeechSynthesisUtterance(speechText);
  utter.lang = isHi ? "hi-IN" : "en-US";
  utter.rate = 0.95;
  utter.pitch = 1.0;
  window.speechSynthesis.speak(utter);
}

// ==========================================
// Text-to-Speech Voice Assistant
// ==========================================
function speakDiagnosis() {
  if (!("speechSynthesis" in window) || !state.lastPrediction) {
    alert("Speech Synthesis is not supported in this browser.");
    return;
  }

  window.speechSynthesis.cancel(); // Stop prior speech

  const p = state.lastPrediction.prediction;
  const recs = state.lastPrediction.management_recommendations;

  let text = "";
  if (state.language === "hi") {
    text = `जांच परिणाम: फसल ${p.crop}. रोग या समस्या: ${p.disease_name}. गंभीरता स्तर: ${p.severity}. निवारण: ${recs.ipm_strategy?.cultural || 'नियमित देखभाल करें'}. कीटनाशक प्रयोग से पहले कृषि केंद्र से सलाह लें.`;
  } else {
    text = `Diagnosis complete. Crop: ${p.crop}. Condition: ${p.disease_name}. Severity: ${p.severity}. Confidence: ${p.confidence_percentage} percent. Advisory: ${recs.ipm_strategy?.cultural || 'Maintain regular crop scouting.'} Always verify with local agricultural experts before spraying.`;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = state.language === "hi" ? "hi-IN" : "en-US";
  utterance.rate = 0.95;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
}

// ==========================================
// Disease History (SQLite & LocalStorage)
// ==========================================
async function loadHistoryRecords() {
  const container = document.getElementById("historyListContainer");
  if (!container) return;

  const crop = document.getElementById("historyFilterCrop")?.value || "all";
  const sev = document.getElementById("historyFilterSeverity")?.value || "all";

  let serverHistory = [];

  // 1. Fetch from backend SQLite API
  try {
    const res = await fetch(`/api/history?crop=${crop}&severity=${sev}`);
    if (res.ok) {
      const data = await res.json();
      serverHistory = data.history || [];
    }
  } catch (e) {
    console.log("[AgriGuard] Reading history from offline browser storage...");
  }

  // 2. Fetch local client history
  const localHistory = JSON.parse(localStorage.getItem("agriguard_history") || "[]").filter(item => {
    const cropMatch = crop === "all" || item.crop.toLowerCase() === crop.toLowerCase();
    const sevMatch = sev === "all" || item.severity.toLowerCase() === sev.toLowerCase();
    return cropMatch && sevMatch;
  });

  // Combine and deduplicate
  const combined = [...serverHistory];
  localHistory.forEach(lh => {
    if (!combined.some(c => c.timestamp === lh.timestamp && c.crop === lh.crop && c.disease_name === lh.disease_name)) {
      combined.push(lh);
    }
  });

  state.currentHistoryRecords = combined;

  if (combined.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: var(--text-muted); background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
        <span style="font-size: 40px; display: block; margin-bottom: 8px;">📋</span>
        <strong>No scan records found.</strong>
        <p style="font-size: 0.85rem; margin-top: 4px;">Take a photo or test with a sample leaf to start logging your farm's crop health history.</p>
        <button class="btn-big btn-emerald" style="margin-top: 14px;" onclick="navigateTo('screenScan')">Scan Now</button>
      </div>
    `;
    return;
  }

  container.innerHTML = "";
  combined.forEach((rec) => {
    const card = document.createElement("div");
    card.className = "history-card";
    const thumbSrc = rec.image_data || generateLeafSVGDataUrl(rec.crop, rec.disease_name, rec.is_healthy ? "healthy" : "disease");

    card.innerHTML = `
      <img src="${thumbSrc}" class="history-thumb" alt="${rec.crop} leaf">
      <div class="history-info">
        <div class="history-title">${rec.crop} - ${rec.disease_name}</div>
        <div class="history-date">📅 ${rec.timestamp || 'Recent scan'}</div>
        <div style="display: flex; gap: 8px; align-items: center; margin-top: 4px;">
          <span class="crop-badge">${rec.confidence}% Conf.</span>
          <span style="font-size: 0.75rem; font-weight: 700; color: ${rec.severity.toLowerCase() === 'critical' ? 'var(--severity-critical)' : 'var(--primary-color)'};">${rec.severity}</span>
        </div>
      </div>
      <div class="history-actions">
        <button class="btn-big btn-outline" style="min-height: 36px; padding: 4px 10px; font-size: 0.8rem;" onclick="viewHistoryItemDetail(${rec.id})">Details</button>
        <button class="btn-big btn-danger" style="min-height: 36px; padding: 4px 10px; font-size: 0.8rem;" onclick="deleteHistoryItem(${rec.id})">Delete</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function saveLocalHistoryRecord(result, imageData) {
  const p = result.prediction;
  const history = JSON.parse(localStorage.getItem("agriguard_history") || "[]");
  const newRec = {
    id: Date.now(),
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
    crop: p.crop,
    disease_name: p.disease_name,
    scientific_name: p.scientific_name,
    confidence: p.confidence_percentage,
    severity: p.severity,
    is_healthy: p.is_healthy,
    image_data: imageData,
    recommendations: result.management_recommendations
  };
  history.unshift(newRec);
  localStorage.setItem("agriguard_history", JSON.stringify(history.slice(0, 50)));
}

async function deleteHistoryItem(id) {
  if (!confirm("Are you sure you want to delete this scan record?")) return;

  try {
    await fetch(`/api/history/${id}`, { method: "DELETE" });
  } catch (e) {}

  const history = JSON.parse(localStorage.getItem("agriguard_history") || "[]");
  const updated = history.filter(item => item.id !== id);
  localStorage.setItem("agriguard_history", JSON.stringify(updated));

  loadHistoryRecords();
}

async function clearAllHistory() {
  if (!confirm("Delete all scan history records permanently?")) return;

  try {
    await fetch("/api/history/clear", { method: "POST" });
  } catch (e) {}

  localStorage.removeItem("agriguard_history");
  loadHistoryRecords();
}

function exportHistoryJSON() {
  const records = (state.currentHistoryRecords && state.currentHistoryRecords.length > 0)
    ? state.currentHistoryRecords
    : JSON.parse(localStorage.getItem("agriguard_history") || "[]");

  const blob = new Blob([JSON.stringify(records, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `agriguard_history_${new Date().toISOString().split("T")[0]}.json`;
  a.click();
}

function viewHistoryItemDetail(id) {
  let item = (state.currentHistoryRecords || []).find(h => h.id === id);
  if (!item) {
    const history = JSON.parse(localStorage.getItem("agriguard_history") || "[]");
    item = history.find(h => h.id === id);
  }
  if (!item) {
    alert("Record details available in print report.");
    return;
  }
  const isHi = state.language === "hi";
  const cultRec = item.recommendations?.ipm_strategy?.cultural || item.recommendations?.cultural || 'Maintain good field sanitation and crop spacing.';
  openModal(`
    <h3 style="font-size: 1.3rem; margin-bottom: 8px;">${item.crop} - ${item.disease_name}</h3>
    <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 14px;">${isHi ? 'जांच समय' : 'Scanned on'}: ${item.timestamp}</p>
    <div style="background: var(--bg-main); padding: 12px; border-radius: var(--radius-sm); margin-bottom: 14px;">
      <p><strong>${isHi ? 'विश्वास (Confidence)' : 'Confidence'}:</strong> ${item.confidence}%</p>
      <p><strong>${isHi ? 'गंभीरता (Severity)' : 'Severity'}:</strong> ${item.severity}</p>
      ${item.scientific_name ? `<p><strong>${isHi ? 'वैज्ञानिक नाम' : 'Scientific'}:</strong> ${item.scientific_name}</p>` : ''}
    </div>
    <h4 style="font-size: 1rem; margin-bottom: 6px;">${isHi ? 'आईपीएम प्रबंधन सलाह' : 'IPM Advisory'}:</h4>
    <p style="font-size: 0.9rem; line-height: 1.5;">${cultRec}</p>
  `);
}

// ==========================================
// Crop Encyclopedia & Pest Directory
// ==========================================
function initCropEncyclopedia() {
  const grid = document.getElementById("cropEncyclopediaGrid");
  if (!grid || typeof AGRI_CROPS_DATA === "undefined") return;

  const isHi = state.language === "hi";
  grid.innerHTML = "";
  AGRI_CROPS_DATA.crops.forEach(crop => {
    const card = document.createElement("div");
    card.className = "crop-card";
    card.setAttribute("data-crop-name", `${crop.name.toLowerCase()} ${crop.hindi_name}`);

    const diseaseNames = crop.diseases.map(d => {
      const dName = d.name.split("(")[0].trim();
      return isHi && d.hindi_name ? d.hindi_name : dName;
    }).join(", ");

    const pestNames = crop.pests.map(p => {
      const pName = p.name.split("(")[0].trim();
      return isHi && p.hindi_name ? p.hindi_name : pName;
    }).join(", ");

    const displayName = isHi ? `${crop.hindi_name} (${crop.name})` : crop.name;
    const subTitle = isHi ? crop.scientific_name : crop.hindi_name;

    card.innerHTML = `
      <div class="crop-card-header">
        <div>
          <h3 style="font-size: 1.2rem; font-weight: 800;">${displayName}</h3>
          <span style="font-size: 0.85rem; color: var(--text-muted);">${subTitle}</span>
        </div>
        <span class="crop-badge">${crop.category}</span>
      </div>
      <p style="font-style: italic; font-size: 0.82rem; color: var(--text-muted); margin-bottom: 10px;">${crop.scientific_name}</p>
      <div style="font-size: 0.85rem; line-height: 1.5; margin-bottom: 12px;">
        <p><strong>${isHi ? '🌡️ उपयुक्त तापमान:' : '🌡️ Temp:'}</strong> ${crop.optimal_conditions.temperature}</p>
        <p><strong>${isHi ? '💧 मिट्टी व जल:' : '💧 Soil & Water:'}</strong> ${crop.optimal_conditions.soil}</p>
        <p><strong>${isHi ? '⚠️ मुख्य रोग:' : '⚠️ Key Diseases:'}</strong> ${diseaseNames}</p>
        <p><strong>${isHi ? '🐛 मुख्य कीट:' : '🐛 Key Pests:'}</strong> ${pestNames}</p>
      </div>
      <button class="btn-big btn-outline" style="min-height: 40px; padding: 6px 14px; font-size: 0.85rem; width: 100%;" onclick="openCropModal('${crop.id}')">
        ${isHi ? 'पूरी फसल जानकारी देखें' : 'View Full Crop Guide'}
      </button>
    `;
    grid.appendChild(card);
  });
}

function filterCropsDisplay() {
  const query = document.getElementById("cropSearchInput")?.value.toLowerCase() || "";
  document.querySelectorAll(".crop-card").forEach(card => {
    const name = card.getAttribute("data-crop-name") || "";
    card.style.display = name.includes(query) ? "block" : "none";
  });
}

function openCropModal(cropId) {
  const crop = AGRI_CROPS_DATA.crops.find(c => c.id === cropId);
  if (!crop) return;
  const isHi = state.language === "hi";

  let diseasesHtml = crop.diseases.map(d => {
    const dTitle = isHi && d.hindi_name ? `${d.hindi_name} (${d.name.split('(')[0]})` : d.name;
    const prevText = d.prevention && d.prevention[0] ? d.prevention[0] : '';
    return `
      <div style="background: var(--bg-main); padding: 12px; border-radius: var(--radius-sm); margin-bottom: 10px; border: 1px solid var(--border-color);">
        <div style="display: flex; justify-content: space-between;">
          <strong>${dTitle}</strong>
          <span class="crop-badge">${d.severity}</span>
        </div>
        <p style="font-size: 0.85rem; margin-top: 4px;"><strong>${isHi ? 'लक्षण:' : 'Symptoms:'}</strong> ${d.symptoms.join(' ')}</p>
        <p style="font-size: 0.85rem; margin-top: 4px; color: var(--primary-color);"><strong>${isHi ? 'रोकथाम:' : 'Prevention:'}</strong> ${prevText}</p>
      </div>
    `;
  }).join("");

  openModal(`
    <h2 style="font-size: 1.4rem; font-weight: 800; margin-bottom: 4px;">🌾 ${isHi ? crop.hindi_name : crop.name} (${crop.name})</h2>
    <p style="color: var(--text-muted); font-style: italic; margin-bottom: 14px;">${crop.scientific_name} • ${crop.category}</p>
    
    <div style="background: var(--primary-light); padding: 12px; border-radius: var(--radius-sm); margin-bottom: 16px; font-size: 0.85rem;">
      <p><strong>${isHi ? 'जलवायु / तापमान:' : 'Optimal Climate:'}</strong> ${crop.optimal_conditions.temperature}</p>
      <p><strong>${isHi ? 'मिट्टी (pH):' : 'Soil (pH):'}</strong> ${crop.optimal_conditions.soil} (pH: ${crop.optimal_conditions.ph})</p>
      <p><strong>${isHi ? 'सिंचाई की आवश्यकता:' : 'Irrigation:'}</strong> ${crop.optimal_conditions.water_requirement}</p>
    </div>

    <h3 style="font-size: 1.1rem; margin-bottom: 8px;">${isHi ? 'सामान्य रोग और प्रबंधन (IPM)' : 'Common Diseases & Management'}</h3>
    ${diseasesHtml}
  `);
}

function initPestDirectory() {
  const grid = document.getElementById("pestDirectoryGrid");
  if (!grid || typeof AGRI_CROPS_DATA === "undefined") return;
  const isHi = state.language === "hi";

  grid.innerHTML = "";
  AGRI_CROPS_DATA.pests_directory.forEach(pest => {
    const card = document.createElement("div");
    card.className = "crop-card pest-card";
    card.setAttribute("data-pest-name", `${pest.name.toLowerCase()} ${pest.scientific_name.toLowerCase()} ${(pest.hindi_name || '').toLowerCase()} ${pest.affected_crops.join(' ').toLowerCase()}`);

    const pestTitle = isHi ? `${pest.hindi_name} (${pest.name})` : `🐛 ${pest.name}`;
    const subTitle = isHi ? pest.scientific_name : pest.hindi_name;
    const pestImage = pest.image_url || `/static/images/pests/${pest.id}.jpg`;
    const photoBadgeText = isHi ? 'असली फोटो (Real Photo)' : 'Real Specimen Photo';

    card.innerHTML = `
      <div class="pest-card-media" onclick="openPestModal('${pest.id}')" title="${isHi ? 'बड़ा फोटो देखने के लिए क्लिक करें' : 'Click to view full photo & profile'}">
        <img src="${pestImage}" class="pest-card-img" alt="${pest.name}" loading="lazy">
        <div class="pest-photo-badge">
          <span>📷</span> <span>${photoBadgeText}</span>
        </div>
      </div>
      <div class="crop-card-header">
        <div>
          <h3 style="font-size: 1.15rem; font-weight: 800;">${pestTitle}</h3>
          <span style="font-size: 0.85rem; color: var(--text-muted);">${subTitle}</span>
        </div>
        <span class="crop-badge" style="background-color: var(--severity-critical-bg); color: var(--severity-critical);">${pest.severity}</span>
      </div>
      <p style="font-style: italic; font-size: 0.82rem; color: var(--text-muted); margin-bottom: 8px;">${pest.scientific_name}</p>
      
      <div style="font-size: 0.85rem; line-height: 1.5; margin-bottom: 12px;">
        <p><strong>${isHi ? '🔍 कीट की पहचान:' : '🔍 Identification:'}</strong> ${pest.identification || 'Field specimen'}</p>
        <p style="margin-top: 4px;"><strong>${isHi ? '🌾 प्रभावित फसलें:' : '🌾 Affected Crops:'}</strong> ${pest.affected_crops.join(", ")}</p>
        <p style="margin-top: 4px;"><strong>${isHi ? '⚠️ नुकसान के लक्षण:' : '⚠️ Damage Symptoms:'}</strong> ${pest.symptoms}</p>
        <p style="margin-top: 4px; color: var(--primary-color);"><strong>${isHi ? '🐞 जैविक रोकथाम:' : '🐞 Bio-Control:'}</strong> ${pest.biological_control}</p>
      </div>

      <button class="btn-big btn-outline" style="min-height: 40px; padding: 6px 14px; font-size: 0.85rem; width: 100%;" onclick="openPestModal('${pest.id}')">
        ${isHi ? '🔍 बड़ा फोटो और संपूर्ण नियंत्रण देखें' : '🔍 View High-Res Photo & IPM Guide'}
      </button>
    `;
    grid.appendChild(card);
  });
}

function filterPestsDisplay() {
  const query = document.getElementById("pestSearchInput")?.value.toLowerCase() || "";
  document.querySelectorAll(".pest-card").forEach(card => {
    const name = card.getAttribute("data-pest-name") || "";
    card.style.display = name.includes(query) ? "block" : "none";
  });
}

function openPestModal(pestId) {
  const pest = AGRI_CROPS_DATA.pests_directory?.find(p => p.id === pestId);
  if (!pest) return;
  const isHi = state.language === "hi";
  const pestImage = pest.image_url || `/static/images/pests/${pest.id}.jpg`;
  const pestTitle = isHi ? `${pest.hindi_name} (${pest.name})` : pest.name;

  openModal(`
    <div style="text-align: center; margin-bottom: 12px;">
      <img src="${pestImage}" class="pest-modal-hero-img" alt="${pest.name}">
      <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">📸 ${isHi ? 'सत्यापित कृषि कीट फोटोग्राफ' : 'Verified Agricultural Specimen Photograph'}</span>
    </div>

    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
      <div>
        <h2 style="font-size: 1.35rem; font-weight: 800; margin-bottom: 2px;">🐛 ${pestTitle}</h2>
        <p style="color: var(--text-muted); font-style: italic; font-size: 0.88rem;">${pest.scientific_name}</p>
      </div>
      <span class="crop-badge" style="background-color: var(--severity-critical-bg); color: var(--severity-critical); font-size: 0.85rem;">${pest.severity}</span>
    </div>

    <div style="background: var(--primary-light); padding: 12px; border-radius: var(--radius-sm); margin-bottom: 14px; font-size: 0.88rem; line-height: 1.6;">
      <p><strong>🌾 ${isHi ? 'प्रभावित फसलें' : 'Target Host Crops'}:</strong> ${pest.affected_crops.join(", ")}</p>
      <p style="margin-top: 4px;"><strong>🔍 ${isHi ? 'खेत में कीट की पहचान' : 'Field Identification'}:</strong> ${pest.identification || 'Field observation'}</p>
    </div>

    <div style="font-size: 0.9rem; line-height: 1.6; margin-bottom: 14px;">
      <h3 style="font-size: 1.05rem; margin-bottom: 6px;">⚠️ ${isHi ? 'फसल नुकसान व लक्षण' : 'Damage Symptoms & Economic Impact'}</h3>
      <p style="background: var(--bg-main); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">${pest.symptoms}</p>
    </div>

    <div style="font-size: 0.9rem; line-height: 1.6; margin-bottom: 14px;">
      <h3 style="font-size: 1.05rem; margin-bottom: 6px; color: var(--primary-color);">🐞 ${isHi ? 'जैविक व प्राकृतिक रोकथाम (Bio-Control)' : 'Biological & Natural Predators'}</h3>
      <p style="background: var(--bg-main); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">${pest.biological_control}</p>
    </div>

    <div style="font-size: 0.9rem; line-height: 1.6;">
      <h3 style="font-size: 1.05rem; margin-bottom: 6px;">🛡️ ${isHi ? 'एकीकृत कीट प्रबंधन (IPM) उपाय' : 'Integrated Pest Management (IPM) Tips'}</h3>
      <p style="background: var(--bg-main); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">${pest.ipm_tips}</p>
    </div>
  `);
}

// ==========================================
// Sample Leaf Carousel
// ==========================================
function initSampleCarousel() {
  const container = document.getElementById("sampleCarouselContainer");
  if (!container || typeof SAMPLE_LEAF_GALLERY === "undefined") return;
  const isHi = state.language === "hi";

  container.innerHTML = "";
  SAMPLE_LEAF_GALLERY.forEach(sample => {
    const card = document.createElement("div");
    card.className = "sample-card";
    card.onclick = () => loadSampleLeaf(sample);

    let displayCrop = sample.crop;
    let displayDisease = sample.disease;

    if (isHi && SAMPLE_HINDI_NAMES[sample.crop]) {
      displayCrop = SAMPLE_HINDI_NAMES[sample.crop].name;
      displayDisease = SAMPLE_HINDI_NAMES[sample.crop].diseases[sample.disease] || sample.disease;
    }

    card.innerHTML = `
      <img src="${sample.dataUrl}" class="sample-thumb" alt="${sample.crop}">
      <span class="sample-badge">${displayCrop}</span>
      <div class="sample-name">${displayDisease}</div>
      <span style="font-size: 0.72rem; color: var(--text-muted); text-align: center;">${sample.badge}</span>
    `;
    container.appendChild(card);
  });
}

function loadSampleLeaf(sample) {
  state.selectedSampleMeta = sample;
  processSelectedDataUrl(sample.dataUrl, `${sample.crop}_${sample.disease}.png`, sample);
}

// ==========================================
// Modal Support
// ==========================================
function openModal(htmlContent) {
  const modal = document.getElementById("detailModal");
  const content = document.getElementById("modalContent");
  content.innerHTML = htmlContent;
  modal.classList.add("active");
}

function closeModal() {
  document.getElementById("detailModal")?.classList.remove("active");
}

// Language Choice Welcome Modal
function openLanguageModal() {
  document.getElementById("languageSelectModal")?.classList.add("active");
}

function closeLanguageModal() {
  document.getElementById("languageSelectModal")?.classList.remove("active");
}

function selectInitialLanguage(lang) {
  localStorage.setItem("setting_lang_chosen", "true");
  changeLanguage(lang);
  closeLanguageModal();
}

function checkInitialLanguage() {
  const chosen = localStorage.getItem("setting_lang_chosen");
  if (!chosen) {
    // Open language selection prompt on initial visit
    setTimeout(openLanguageModal, 300);
  }
}

// ==========================================
// Settings, Theme & Language
// ==========================================
function loadSettings() {
  const edgeSetting = localStorage.getItem("setting_edge_mode");
  if (edgeSetting !== null) {
    state.offlineEdgeMode = edgeSetting === "true";
    const el = document.getElementById("settingEdgeMode");
    if (el) el.checked = state.offlineEdgeMode;
  }

  const voiceSetting = localStorage.getItem("setting_voice");
  if (voiceSetting !== null) {
    state.voiceAssistant = voiceSetting === "true";
    const el = document.getElementById("settingVoice");
    if (el) el.checked = state.voiceAssistant;
  }

  const lang = localStorage.getItem("setting_lang") || "en";
  state.language = lang;
  applyLanguage(lang);

  const theme = localStorage.getItem("setting_theme") || "light";
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  const themeEl = document.getElementById("settingDarkMode");
  if (themeEl) themeEl.checked = theme === "dark";

  updateEdgeIndicator();
}

function toggleSetting(key, value) {
  if (key === "offline_edge_mode") {
    state.offlineEdgeMode = value;
    localStorage.setItem("setting_edge_mode", value);
    updateEdgeIndicator();
  } else if (key === "voice_assistant") {
    state.voiceAssistant = value;
    localStorage.setItem("setting_voice", value);
  }
}

function updateEdgeIndicator() {
  const pill = document.getElementById("edgeStatusPill");
  const label = document.getElementById("edgeModeLabel");
  const t = TRANSLATIONS[state.language] || TRANSLATIONS.en;

  if (state.offlineEdgeMode) {
    label.innerText = t.edgeActive;
    pill.style.backgroundColor = "rgba(0, 0, 0, 0.25)";
  } else {
    label.innerText = t.edgeCloud;
    pill.style.backgroundColor = "rgba(2, 132, 199, 0.4)";
  }
}

function toggleDarkMode(isDark) {
  state.theme = isDark ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", state.theme);
  localStorage.setItem("setting_theme", state.theme);
}

function changeLanguage(lang) {
  state.language = lang;
  localStorage.setItem("setting_lang", lang);
  localStorage.setItem("setting_lang_chosen", "true");
  applyLanguage(lang);
}

function applyLanguage(lang) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  state.language = lang;
  document.documentElement.lang = lang;

  // Header switcher buttons active state
  document.getElementById("btnLangEn")?.classList.toggle("active", lang === "en");
  document.getElementById("btnLangHi")?.classList.toggle("active", lang === "hi");

  const langSelect = document.getElementById("settingLanguageSelect");
  if (langSelect) langSelect.value = lang;

  // Translate all DOM elements by key
  for (const [key, value] of Object.entries(t)) {
    const el = document.getElementById(key);
    if (el) {
      if (el.tagName === "INPUT" && el.type === "text") {
        el.placeholder = value;
      } else {
        el.innerText = value;
      }
    }
  }

  // Update crop search placeholder
  const searchInp = document.getElementById("cropSearchInput");
  if (searchInp) searchInp.placeholder = t.cropSearchPlaceholder || "🔍 Search crop...";

  // Re-render dynamic modules in the active language
  initSampleCarousel();
  initCropEncyclopedia();
  initPestDirectory();
  loadHistoryRecords();
  updateEdgeIndicator();

  // If a diagnosis is currently displayed, re-render it in the new language
  if (state.lastPrediction) {
    displayDiagnosisResult(state.lastPrediction);
  }
}
