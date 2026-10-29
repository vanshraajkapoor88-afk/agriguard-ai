// AgriGuard AI - Interactive Test Leaf Sample Generator & Library
// Generates SVG-based realistic leaf image data URLs for one-click testing

function generateLeafSVGDataUrl(crop, disease, type = "disease") {
  const isHealthy = type === "healthy";
  let leafColor = "#2e7d32";
  let spotColor = "#5d4037";
  let haloColor = "#fbc02d";
  let spotCount = 8;

  if (crop === "Rice") {
    leafColor = "#43a047";
    spotColor = "#795548";
    haloColor = "#ffeb3b";
    spotCount = 10;
  } else if (crop === "Wheat") {
    leafColor = "#8d6e63";
    spotColor = "#ff9800";
    haloColor = "#ffeb3b";
    spotCount = 14;
  } else if (crop === "Tomato") {
    leafColor = "#2e7d32";
    spotColor = "#4e342e";
    haloColor = "#ffb300";
    spotCount = 10;
  } else if (crop === "Potato") {
    leafColor = "#388e3c";
    spotColor = "#3e2723";
    haloColor = "#fff59d";
    spotCount = 12;
  } else if (crop === "Maize") {
    leafColor = "#689f38";
    spotColor = "#4e342e";
    haloColor = "#c0ca33";
    spotCount = 8;
  } else if (crop === "Cotton") {
    leafColor = "#2e7d32";
    spotColor = "#5d4037";
    haloColor = "#e65100";
    spotCount = 9;
  } else if (crop === "Apple") {
    leafColor = "#1b5e20";
    spotColor = "#263238";
    haloColor = "#9e9e9e";
    spotCount = 12;
  } else if (crop === "Chili") {
    leafColor = "#388e3c";
    spotColor = "#bf360c";
    haloColor = "#ffcc80";
    spotCount = 11;
  }

  let spotsSvg = "";
  if (!isHealthy) {
    const coords = [
      [110, 80, 10], [90, 130, 14], [130, 150, 12], [105, 180, 9],
      [75, 100, 8], [140, 110, 11], [115, 120, 15], [85, 160, 13],
      [125, 95, 9], [100, 145, 16], [135, 175, 10], [80, 135, 7]
    ];
    for (let i = 0; i < Math.min(spotCount, coords.length); i++) {
      const [sx, sy, sr] = coords[i];
      spotsSvg += `
        <circle cx="${sx}" cy="${sy}" r="${sr + 3}" fill="${haloColor}" opacity="0.6"/>
        <circle cx="${sx}" cy="${sy}" r="${sr}" fill="${spotColor}" opacity="0.9"/>
        <circle cx="${sx}" cy="${sy}" r="${Math.max(2, sr - 4)}" fill="#212121" opacity="0.75"/>
      `;
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224 224" width="224" height="224">
    <rect width="224" height="224" fill="#f4f6f0"/>
    <g transform="translate(12, 12)">
      <!-- Leaf Blade -->
      <path d="M 100 10 C 170 30, 190 120, 100 190 C 10 120, 30 30, 100 10 Z" fill="${leafColor}" stroke="#1b5e20" stroke-width="2"/>
      <!-- Main Central Vein -->
      <path d="M 100 15 Q 100 100, 100 188" stroke="#a5d6a7" stroke-width="3" fill="none"/>
      <!-- Lateral Veins -->
      <path d="M 100 45 Q 65 35, 45 40 M 100 45 Q 135 35, 155 40" stroke="#a5d6a7" stroke-width="1.8" fill="none"/>
      <path d="M 100 80 Q 60 70, 35 80 M 100 80 Q 140 70, 165 80" stroke="#a5d6a7" stroke-width="1.8" fill="none"/>
      <path d="M 100 115 Q 55 105, 35 120 M 100 115 Q 145 105, 165 120" stroke="#a5d6a7" stroke-width="1.8" fill="none"/>
      <path d="M 100 150 Q 70 145, 55 160 M 100 150 Q 130 145, 145 160" stroke="#a5d6a7" stroke-width="1.8" fill="none"/>
      <!-- Lesions / Disease Spots -->
      ${spotsSvg}
    </g>
    <!-- Label Badge -->
    <rect x="8" y="196" width="208" height="22" rx="4" fill="rgba(0,0,0,0.6)"/>
    <text x="112" y="211" fill="#ffffff" font-size="10" font-family="sans-serif" font-weight="bold" text-anchor="middle">
      ${crop} - ${isHealthy ? 'Healthy Leaf' : disease}
    </text>
  </svg>`;

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const SAMPLE_LEAF_GALLERY = [
  {
    id: "sample_tomato_early_blight",
    crop: "Tomato",
    disease: "Early Blight",
    severity: "Moderate",
    type: "disease",
    badge: "Fungal (Target Spot)",
    desc: "Alternaria solani concentric bullseye lesions on lower leaf.",
    dataUrl: generateLeafSVGDataUrl("Tomato", "Early Blight")
  },
  {
    id: "sample_rice_blast",
    crop: "Rice",
    disease: "Rice Blast",
    severity: "Critical",
    type: "disease",
    badge: "Fungal (Spindle Spot)",
    desc: "Pyricularia oryzae diamond-shaped lesions with grayish centers.",
    dataUrl: generateLeafSVGDataUrl("Rice", "Rice Blast")
  },
  {
    id: "sample_potato_late_blight",
    crop: "Potato",
    disease: "Late Blight",
    severity: "Critical",
    type: "disease",
    badge: "Oomycete (Water Mold)",
    desc: "Phytophthora infestans dark water-soaked spreading rot.",
    dataUrl: generateLeafSVGDataUrl("Potato", "Late Blight")
  },
  {
    id: "sample_wheat_yellow_rust",
    crop: "Wheat",
    disease: "Yellow / Stripe Rust",
    severity: "Critical",
    type: "disease",
    badge: "Fungal (Puccinia)",
    desc: "Puccinia striiformis bright yellow pustules along leaf veins.",
    dataUrl: generateLeafSVGDataUrl("Wheat", "Yellow Rust")
  },
  {
    id: "sample_maize_armyworm",
    crop: "Maize",
    disease: "Fall Armyworm Damage",
    severity: "Critical",
    type: "pest",
    badge: "Pest Infestation",
    desc: "Spodoptera frugiperda ragged whorl holes with frass.",
    dataUrl: generateLeafSVGDataUrl("Maize", "Fall Armyworm", "pest")
  },
  {
    id: "sample_cotton_leaf_curl",
    crop: "Cotton",
    disease: "Cotton Leaf Curl Virus",
    severity: "Critical",
    type: "disease",
    badge: "Viral (CLCuV)",
    desc: "Begomovirus upward leaf cupping and vein thickening.",
    dataUrl: generateLeafSVGDataUrl("Cotton", "Leaf Curl")
  },
  {
    id: "sample_apple_scab",
    crop: "Apple",
    disease: "Apple Scab",
    severity: "Critical",
    type: "disease",
    badge: "Fungal (Venturia)",
    desc: "Venturia inaequalis olive-green velvety scabs.",
    dataUrl: generateLeafSVGDataUrl("Apple", "Scab")
  },
  {
    id: "sample_chili_dieback",
    crop: "Chili",
    disease: "Anthracnose / Dieback",
    severity: "Critical",
    type: "disease",
    badge: "Fungal (Colletotrichum)",
    desc: "Colletotrichum capsici dark sunken fruit & leaf lesions.",
    dataUrl: generateLeafSVGDataUrl("Chili", "Anthracnose")
  },
  {
    id: "sample_tomato_healthy",
    crop: "Tomato",
    disease: "Healthy Foliage",
    severity: "None",
    type: "healthy",
    badge: "Clean & Robust",
    desc: "Healthy green tomato leaflet without fungal lesions.",
    dataUrl: generateLeafSVGDataUrl("Tomato", "Healthy", "healthy")
  }
];
