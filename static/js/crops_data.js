// AgriGuard AI - Offline Crop & Pest Database
// Available directly in browser memory for zero-latency offline edge lookup

const AGRI_CROPS_DATA = {
  "crops": [
    {
      "id": "rice",
      "name": "Rice (Paddy)",
      "hindi_name": "धान / चावल",
      "scientific_name": "Oryza sativa",
      "category": "Cereal Grain",
      "optimal_conditions": {
        "temperature": "20°C - 35°C",
        "soil": "Clayey loam or alluvial soils with high water-retention",
        "ph": "5.5 - 6.5",
        "water_requirement": "High (standing water during vegetative phase)"
      },
      "diseases": [
        {
          "id": "rice_blast",
          "name": "Rice Blast (Pyricularia oryzae)",
          "hindi_name": "झुलसा रोग (राइस ब्लास्ट)",
          "pathogen_type": "Fungal",
          "severity": "Critical",
          "affected_parts": ["Leaves", "Collars", "Panicles", "Nodes"],
          "symptoms": [
            "Spindle-shaped or diamond-shaped lesions with grayish-white centers and brownish-red borders on leaf blades.",
            "Dark brown lesions on panicle neck ('neck blast'), causing lodging and empty, unfilled grains.",
            "Blackish rot on stem nodes causing severe breakage."
          ],
          "causes": [
            "Excessive nitrogen fertilizer application without balanced potassium.",
            "High relative humidity (>90%) and frequent leaf wetness (dew or light rain).",
            "Dense plant spacing impeding air circulation."
          ],
          "prevention": [
            "Treat certified seeds with Trichoderma viride or Pseudomonas fluorescens prior to nursery sowing.",
            "Maintain balanced NPK ratio (avoid excessive nitrogenous fertilizers; split nitrogen doses).",
            "Maintain optimal plant spacing (20 cm x 15 cm) to improve field aeration.",
            "Destroy crop residues and eradicate weed hosts (such as Echinochloa grass) along bunds."
          ],
          "ipm_strategy": {
            "cultural": "Avoid prolonged continuous ponding; practice alternate wetting and moderate drying. Drain excess standing water if blast begins.",
            "biological": "Foliar spray of antagonistic bacterial formulations: Pseudomonas fluorescens @ 5g/liter of water at tiller and panicle initiation.",
            "mechanical": "Roguing and burning of severely infected early-seedling clumps to prevent spore dispersal.",
            "chemical_advisory": "If economic threshold (>2-5% leaf area affected or neck blast symptoms appear) is breached, consult local agricultural extension officer. Approved fungicides (such as Tricyclazole 75% WP or Isoprothiolane 40% EC) should be applied strictly at manufacturer-recommended dilution. Observe minimum pre-harvest interval (PHI) of 21 days."
          },
          "safety_warning": "Always wear protective goggles, nitrile gloves, and a mask when preparing sprays. Never spray against the wind. Follow statutory product label instructions approved by Central Insecticides Board (CIB&RC) or local agricultural ministry."
        },
        {
          "id": "rice_bacterial_blight",
          "name": "Bacterial Leaf Blight (Xanthomonas oryzae)",
          "hindi_name": "जीवाणु झुलसा रोग",
          "pathogen_type": "Bacterial",
          "severity": "Moderate to Critical",
          "affected_parts": ["Leaf blades", "Leaf tips", "Margins"],
          "symptoms": [
            "Water-soaked stripes beginning at leaf tips or margins, rapidly turning yellowish-white to bleached gray.",
            "Milky bacterial exudate droplets appearing on young lesions in morning dew.",
            "Kresek phase: Systemic seedling wilt leading to plant collapse."
          ],
          "causes": [
            "Strong winds, hail, or heavy monsoon rain causing micro-abrasions in plant foliage.",
            "High nitrogen levels and flooded nursery beds.",
            "Use of infected seeds or irrigation water carrying bacterial inoculum."
          ],
          "prevention": [
            "Soak seeds in 0.05% Streptocycline + Copper oxychloride solution or warm water (52°C for 30 minutes) before sowing.",
            "Apply muriate of potash (potassium) to fortify plant cell wall resistance.",
            "Plant resistant cultivars (e.g., Improved Samba Mahsuri, IR64)."
          ],
          "ipm_strategy": {
            "cultural": "Drain flood water from field temporarily for 3-4 days to arrest bacterial multiplication. Avoid clipping seedling tops during transplanting.",
            "biological": "Seed and soil treatment with Pseudomonas fluorescens biocontrol strain.",
            "mechanical": "Sterilize sickles and threshing equipment between fields.",
            "chemical_advisory": "Copper hydroxide or Copper oxychloride combined with approved bactericide spray under expert supervision."
          },
          "safety_warning": "Bactericides require precise dosage. Excessive rates induce phytotoxicity and burn leaves. Follow local KVK guidelines."
        },
        {
          "id": "rice_brown_spot",
          "name": "Brown Spot (Bipolaris oryzae)",
          "hindi_name": "भूरा धब्बा रोग",
          "pathogen_type": "Fungal",
          "severity": "Moderate",
          "affected_parts": ["Leaves", "Glumes", "Seeds"],
          "symptoms": [
            "Small circular or oval brown spots resembling sesame seeds with yellow halo.",
            "Discolored, spotted seeds with reduced germination vigor."
          ],
          "causes": [
            "Nutrient-deficient soils (especially lacking zinc, potassium, or iron).",
            "Drought stress or erratic irrigation cycles."
          ],
          "prevention": [
            "Soil testing to rectify micronutrient deficiencies (apply Zinc Sulphate @ 25 kg/ha).",
            "Hot water seed treatment (53°C for 10 min) or Carbendazim seed dressing."
          ],
          "ipm_strategy": {
            "cultural": "Ensure balanced nutrition and avoid moisture stress during panicle development.",
            "biological": "Neem cake soil amendment @ 250 kg/ha to improve root resilience.",
            "mechanical": "Remove volunteer plants and infected crop stubble post-harvest.",
            "chemical_advisory": "Foliar spray of Mancozeb 75% WP @ 2g/L or Edifenphos upon reaching threshold, as advised by extension center."
          },
          "safety_warning": "Wear protective gear during handling. Store chemicals away from drinking water sources."
        }
      ],
      "pests": [
        {
          "id": "rice_stem_borer",
          "name": "Yellow Stem Borer (Scirpophaga incertulas)",
          "hindi_name": "तना छेदक",
          "symptoms": [
            "'Dead heart' symptom: central shoot dries up during vegetative stage.",
            "'Whitehead' symptom: empty whitish panicles standing erect during heading stage."
          ],
          "affected_parts": ["Tiller core", "Stem base"],
          "ipm_recommendations": "Install pheromone traps @ 8-10 traps/ha. Release egg parasitoids (Trichogramma japonicum) @ 100,000/ha at weekly intervals. Apply botanical neem oil 1500 ppm @ 3ml/L."
        },
        {
          "id": "rice_brown_planthopper",
          "name": "Brown Planthopper (Nilaparvata lugens)",
          "hindi_name": "भूरा माहू / तेला",
          "symptoms": [
            "'Hopper burn': Circular patches of yellowing and drying plants in the field.",
            "Sooty mold growth on honeydew deposits at the plant base."
          ],
          "affected_parts": ["Stem base", "Lower leaf sheaths"],
          "ipm_recommendations": "Maintain 'alleyways' (skip one row every 2-3 meters) for aeration and sunlight. Avoid broad-spectrum pyrethroids which kill natural predators like spiders. Drain standing water for 3-4 days to expose nymphs."
        }
      ]
    },
    {
      "id": "wheat",
      "name": "Wheat",
      "hindi_name": "गेहूं",
      "scientific_name": "Triticum aestivum",
      "category": "Cereal Grain",
      "optimal_conditions": {
        "temperature": "15°C - 24°C",
        "soil": "Well-drained fertile loamy soil",
        "ph": "6.0 - 7.5",
        "water_requirement": "Moderate (4-6 critical irrigation stages)"
      },
      "diseases": [
        {
          "id": "wheat_yellow_rust",
          "name": "Yellow / Stripe Rust (Puccinia striiformis)",
          "hindi_name": "पीला रतुआ / पीला गेरुई",
          "pathogen_type": "Fungal",
          "severity": "Critical",
          "affected_parts": ["Leaves", "Glumes", "Leaf sheaths"],
          "symptoms": [
            "Bright yellow pustules (uredinia) arranged in narrow, parallel stripes along leaf veins.",
            "Yellow powdery dust rubs off easily on fingers or cloth.",
            "Premature drying of entire leaves leading to shriveled grains."
          ],
          "causes": [
            "Cool temperatures (10°C - 15°C) combined with high humidity, dew, and intermittent rain in winter months.",
            "Airborne spores transported across long distances by wind currents."
          ],
          "prevention": [
            "Cultivate rust-resistant varieties approved by wheat research institutes (e.g., HD-2967, DBW-187, PBW-550).",
            "Avoid late sowing; plant before November 15 in North Indian plains.",
            "Eliminate alternate weed hosts like Phalaris minor and wild grasses."
          ],
          "ipm_strategy": {
            "cultural": "Conduct weekly field scouting in cold weather, especially in shaded or low-lying microclimates.",
            "biological": "Seed inoculation with Trichoderma harzianum to boost initial plant immunity.",
            "mechanical": "Rogue out early focal spots ('spot burning' or safe disposal) before wind spreads spores.",
            "chemical_advisory": "Upon first detection of yellow stripe rust patches, spray Propiconazole 25% EC @ 1ml/L or Tebuconazole 250 EC @ 1ml/L as recommended by IIWBR. Repeat after 15 days if rust pressure persists."
          },
          "safety_warning": "Observe a minimum 30-day withholding period prior to harvesting wheat intended for human or livestock consumption."
        },
        {
          "id": "wheat_powdery_mildew",
          "name": "Powdery Mildew (Blumeria graminis)",
          "hindi_name": "चूर्णिल आसिता (सफेद फफूंदी)",
          "pathogen_type": "Fungal",
          "severity": "Moderate",
          "affected_parts": ["Lower leaves", "Stems", "Ears"],
          "symptoms": [
            "Fluffy white-to-gray cottony fungal patches on the upper surface of lower leaves.",
            "Patches turn dull brown with tiny black fruiting bodies (cleistothecia)."
          ],
          "causes": ["Dense canopy, over-irrigation, cloudy days with temperatures between 15°C - 20°C."],
          "prevention": ["Maintain moderate seed rates (100 kg/ha).", "Apply balanced fertilizer; reduce excess top-dressed urea."],
          "ipm_strategy": {
            "cultural": "Avoid frequent sprinkler irrigation; prefer furrow or drip method to keep canopy dry.",
            "biological": "Wettable sulfur spray @ 2.5g/L or bio-fungicide Bacillus subtilis.",
            "mechanical": "Prune weed borders around the perimeter of the field.",
            "chemical_advisory": "Triazole fungicides can be applied if flag leaves are threatened. Consult agricultural officer."
          },
          "safety_warning": "Do not apply sulfur products when daytime temperatures exceed 30°C to avoid scorching leaf tissue."
        }
      ],
      "pests": [
        {
          "id": "wheat_aphid",
          "name": "Wheat Aphid (Rhopalosiphum padi)",
          "hindi_name": "गेहूं का चेपा / माहू",
          "symptoms": [
            "Clusters of tiny green/brown insects sucking sap from ear heads and tender flag leaves.",
            "Stunted growth, yellowing leaves, and honeydew coating leading to sooty mold."
          ],
          "affected_parts": ["Flag leaf", "Tender ear-heads"],
          "ipm_recommendations": "Conserve predatory Ladybird beetles (Coccinella) and Chrysoperla carnea. Spray Neem Seed Kernel Extract (NSKE 5%) or Azadirachtin 0.03% @ 5ml/L when aphid population exceeds 10-15 aphids/tiller."
        }
      ]
    },
    {
      "id": "tomato",
      "name": "Tomato",
      "hindi_name": "टमाटर",
      "scientific_name": "Solanum lycopersicum",
      "category": "Vegetable / Solanaceous",
      "optimal_conditions": {
        "temperature": "18°C - 28°C",
        "soil": "Deep, well-drained sandy loam rich in organic matter",
        "ph": "6.0 - 6.8",
        "water_requirement": "Moderate, regular (drip irrigation preferred to prevent splash)"
      },
      "diseases": [
        {
          "id": "tomato_early_blight",
          "name": "Early Blight (Alternaria solani)",
          "hindi_name": "अगेती झुलसा",
          "pathogen_type": "Fungal",
          "severity": "Moderate to Severe",
          "affected_parts": ["Lower leaves", "Stems", "Fruit calyx"],
          "symptoms": [
            "Concentric rings producing a characteristic 'target-board' or bullseye appearance on older leaves.",
            "Yellow halo surrounding brown necrotic spots.",
            "Leaves turn completely yellow, wither, and drop prematurely, exposing green fruit to sunscald."
          ],
          "causes": [
            "Warm temperatures (24°C - 29°C) combined with high humidity or heavy rainfall.",
            "Overhead sprinkler irrigation splashing soil-borne spores onto lower foliage."
          ],
          "prevention": [
            "Stake plants and mulch soil with clean straw or black plastic mulch to prevent soil splashing.",
            "Practice 3-year crop rotation with non-solanaceous crops (avoid planting after potato or eggplant).",
            "Prune bottom 20-30 cm of foliage to ensure proper air circulation."
          ],
          "ipm_strategy": {
            "cultural": "Irrigate at ground level using drip irrigation; never wet tomato foliage late in the afternoon.",
            "biological": "Weekly sprays of Trichoderma viride or Bacillus amyloliquefaciens @ 5g/L.",
            "mechanical": "Remove and bag infected lower leaves immediately upon spotting the first concentric lesions.",
            "chemical_advisory": "Preventive spray with Mancozeb 75% WP @ 2.5g/L or Chlorothalonil 75% WP @ 2g/L. If disease advances, Azoxystrobin or Difenoconazole under certified agronomist prescription."
          },
          "safety_warning": "Observe statutory pre-harvest intervals (typically 3-7 days for vegetables) to avoid pesticide residue in harvested tomatoes."
        },
        {
          "id": "tomato_late_blight",
          "name": "Late Blight (Phytophthora infestans)",
          "hindi_name": "पछेती झुलसा",
          "pathogen_type": "Oomycete / Water Mold",
          "severity": "Critical",
          "affected_parts": ["Leaves", "Stems", "Fruits"],
          "symptoms": [
            "Irregular, rapidly expanding dark water-soaked greasy lesions on leaves.",
            "Delicate white fungal-like fuzz on the underside of leaves during damp mornings.",
            "Large, firm, dark brown greasy rot on tomato fruits."
          ],
          "causes": ["Cool, wet conditions (15°C - 22°C) with persistent fog, mist, or rain (>90% humidity)."],
          "prevention": ["Plant resistant hybrid cultivars.", "Avoid planting adjacent to potato fields.", "Maintain wide row spacing."],
          "ipm_strategy": {
            "cultural": "Destroy volunteer tomato/potato plants and cull piles. Eliminate infected plants promptly.",
            "biological": "Copper octanoate (copper soap) or bio-fungicide sprays.",
            "mechanical": "Remove and burn severely infected plants; do not compost late blight debris.",
            "chemical_advisory": "Contact fungicides (Mancozeb, Copper Oxychloride) for prevention. Systemic fungicides (Metalaxyl-M + Mancozeb) for outbreaks under expert guidance."
          },
          "safety_warning": "Late blight can decimate an entire field within 3-5 days. Act immediately upon detection while strictly observing personal safety equipment rules."
        },
        {
          "id": "tomato_leaf_curl",
          "name": "Tomato Leaf Curl Virus (ToLCV)",
          "hindi_name": "पर्ण कुंचन विषाणु रोग (मुर्रा रोग)",
          "pathogen_type": "Viral (Geminivirus)",
          "severity": "Critical",
          "affected_parts": ["Terminal shoots", "Leaves", "Flowering clusters"],
          "symptoms": [
            "Upward and inward rolling of leaf margins; leaves become leathery, thick, and stunted.",
            "Severe plant stunting, bushy upright habit, and interveinal yellowing (chlorosis).",
            "Flower drop with negligible fruit set."
          ],
          "causes": ["Transmitted exclusively by the silverleaf whitefly vector (Bemisia tabaci).", "Hot, dry periods favoring massive whitefly proliferation."],
          "prevention": [
            "Grow nursery seedlings under 40-50 mesh insect-proof net tunnels.",
            "Install yellow sticky traps (15-20 traps/acre) to monitor and trap whitefly vectors.",
            "Plant 2-3 barrier rows of tall maize or sorghum around the tomato field boundary."
          ],
          "ipm_strategy": {
            "cultural": "Uproot and bury symptomatic virused plants immediately to prevent serving as virus reservoirs.",
            "biological": "Spray 2% Neem oil (Azadirachtin 10000 ppm @ 2ml/L) or Lecanicillium lecanii entomopathogenic fungus.",
            "mechanical": "Keep fields free of weeds like Parthenium and Solanum nigrum which host whiteflies.",
            "chemical_advisory": "Control whitefly vectors at nymphal stage using approved systemic insecticides (Acetamiprid 20% SP or Spiromesifen) under guidance. No chemical cure exists for the virus once inside the plant."
          },
          "safety_warning": "Do not spray insecticides during peak honeybee foraging hours (early morning to mid-day) to prevent pollinator toxicity."
        }
      ],
      "pests": [
        {
          "id": "tomato_fruit_borer",
          "name": "Tomato Fruit Borer (Helicoverpa armigera)",
          "hindi_name": "टमाटर फल छेदक",
          "symptoms": [
            "Circular bore holes in ripening and green fruits, often with larval fecal pellets at the entry site.",
            "Damaged fruits turn soft, rot, and fall off."
          ],
          "affected_parts": ["Flowers", "Fruits"],
          "ipm_recommendations": "Grow African Marigold as a trap crop (1 row marigold : 16 rows tomato). Install sex pheromone traps @ 5 traps/acre. Spray Bacillus thuringiensis (Bt) @ 2g/L or NPV (Nuclear Polyhedrosis Virus) @ 250 LE/ha in evening hours."
        }
      ]
    },
    {
      "id": "potato",
      "name": "Potato",
      "hindi_name": "आलू",
      "scientific_name": "Solanum tuberosum",
      "category": "Tuber / Solanaceous",
      "optimal_conditions": {
        "temperature": "15°C - 20°C for tuberization",
        "soil": "Loose, well-aerated sandy loam with abundant organic matter",
        "ph": "5.2 - 6.5",
        "water_requirement": "Moderate, sensitive to waterlogging"
      },
      "diseases": [
        {
          "id": "potato_late_blight",
          "name": "Late Blight (Phytophthora infestans)",
          "hindi_name": "आलू का पछेती झुलसा",
          "pathogen_type": "Oomycete",
          "severity": "Critical",
          "affected_parts": ["Foliage", "Stems", "Tubers"],
          "symptoms": [
            "Water-soaked lesions on leaf margins turning brownish-black rapidly.",
            "Downy white mildew on leaf undersides under humid conditions.",
            "Tuber flesh exhibits coppery-brown granular dry rot under the skin."
          ],
          "causes": ["Relative humidity > 90% and temperature between 10°C - 20°C for 2 consecutive days.", "Planting infected seed tubers."],
          "prevention": [
            "Plant only certified disease-free seed tubers.",
            "De-haulm (cut and destroy foliage) 10-14 days prior to harvesting to prevent tuber contamination.",
            "High earthing-up to bury tubers deeply and prevent wash-in of spores."
          ],
          "ipm_strategy": {
            "cultural": "Avoid excessive overhead irrigation; monitor weather forecasts for late blight warnings.",
            "biological": "Bio-agent Trichoderma viride seed tuber treatment (10g/kg seed).",
            "mechanical": "Discard and burn rotten tubers during grading.",
            "chemical_advisory": "Prophylactic spray of Mancozeb 75% WP @ 2.5g/L before canopy closes. In case of infection, Cymoxanil + Mancozeb as recommended by CPRI."
          },
          "safety_warning": "Follow protective equipment rules. Do not feed blighted potato vines to dairy cattle."
        },
        {
          "id": "potato_early_blight",
          "name": "Early Blight (Alternaria solani)",
          "hindi_name": "आलू का अगेती झुलसा",
          "pathogen_type": "Fungal",
          "severity": "Moderate",
          "affected_parts": ["Foliage", "Stems"],
          "symptoms": [
            "Dark brown to black target-like concentric rings on leaves.",
            "Lower leaves dry up, become brittle and paper-like."
          ],
          "causes": ["Alternating dry and humid conditions with moderate warm temperatures (22°C - 28°C)."],
          "prevention": ["Proper crop nutrition with adequate potassium.", "Crop rotation with cereals or legumes."],
          "ipm_strategy": {
            "cultural": "Maintain optimal irrigation intervals to avoid water stress.",
            "biological": "Seed tuber dip in Pseudomonas fluorescens suspension.",
            "mechanical": "Remove volunteer plants and solanaceous weeds.",
            "chemical_advisory": "Foliar application of Mancozeb 75% WP or Chlorothalonil under advisory."
          },
          "safety_warning": "Check expiry date on chemical containers and store in locked storage."
        }
      ],
      "pests": [
        {
          "id": "potato_tuber_moth",
          "name": "Potato Tuber Moth (Phthorimaea operculella)",
          "hindi_name": "आलू का पतंगा",
          "symptoms": [
            "Mined tunnels with dirty frass in leaves and stems.",
            "Larvae bore into tubers both in field and storage, causing decay."
          ],
          "affected_parts": ["Tubers", "Shoots"],
          "ipm_recommendations": "Ensure adequate earthing up (at least 10 cm soil over tubers). Store seed potatoes covered with a 2-3 cm layer of dried Lantana camara or neem leaves. Install sex pheromone traps @ 20 traps/ha."
        }
      ]
    },
    {
      "id": "maize",
      "name": "Maize (Corn)",
      "hindi_name": "मक्का",
      "scientific_name": "Zea mays",
      "category": "Cereal / Coarse Grain",
      "optimal_conditions": {
        "temperature": "21°C - 30°C",
        "soil": "Well-drained deep loamy soil rich in organic matter",
        "ph": "5.8 - 7.0",
        "water_requirement": "Moderate (critical at tasseling and silking stages)"
      },
      "diseases": [
        {
          "id": "maize_turcicum_leaf_blight",
          "name": "Northern Corn Leaf Blight (Exserohilum turcicum)",
          "hindi_name": "मक्का का झुलसा रोग",
          "pathogen_type": "Fungal",
          "severity": "Moderate to Severe",
          "affected_parts": ["Leaf blades", "Sheaths"],
          "symptoms": [
            "Long, elliptical, grayish-green or tan lesions ('cigar-shaped') up to 15 cm long.",
            "Lesions coalesce, causing extensive burning and premature leaf death.",
            "Dull olive-green velvety spores visible on lesions during damp conditions."
          ],
          "causes": ["Cool to moderate temperatures (18°C - 26°C) with persistent leaf moisture and overcast sky."],
          "prevention": ["Plant resistant single cross hybrids.", "Deep summer ploughing to bury pathogen-bearing maize residue.", "Practice crop rotation."],
          "ipm_strategy": {
            "cultural": "Avoid high plant densities; adhere to 60 cm x 20 cm spacing.",
            "biological": "Seed treatment with Trichoderma viride @ 4g/kg seed.",
            "mechanical": "Strip infected lower leaves after flowering to arrest vertical spread.",
            "chemical_advisory": "Foliar spray with Mancozeb @ 2.5g/L or Azoxystrobin + Difenoconazole if lesions appear before silking stage."
          },
          "safety_warning": "Observe recommended safety equipment and wind directions during spraying."
        }
      ],
      "pests": [
        {
          "id": "maize_fall_armyworm",
          "name": "Fall Armyworm (Spodoptera frugiperda)",
          "hindi_name": "फॉल आर्मीवॉर्म (सैनिक कीट)",
          "symptoms": [
            "Skeletonized 'window-pane' feeding holes on young whorl leaves.",
            "Extensive, ragged, shot-hole damage on leaves with mounds of sawdust-like coarse frass inside the whorl.",
            "Bored entry holes in developing corn cobs."
          ],
          "affected_parts": ["Central leaf whorl", "Silks", "Cobs"],
          "ipm_recommendations": "Deep summer ploughing. Drop a pinch of dry sand mixed with wood ash (or lime) into the whorl. Install FAW pheromone traps @ 5/acre. Spray bio-pesticide Bacillus thuringiensis kurstaki (Bt) @ 2g/L. If infestation crosses 10-20% threshold, apply Chlorantraniliprole 18.5% SC @ 0.4ml/L directly into whorl."
        }
      ]
    },
    {
      "id": "cotton",
      "name": "Cotton",
      "hindi_name": "कपास",
      "scientific_name": "Gossypium hirsutum",
      "category": "Fiber / Cash Crop",
      "optimal_conditions": {
        "temperature": "21°C - 35°C",
        "soil": "Deep black cotton soils (vertisols) or alluvial loam",
        "ph": "6.0 - 8.0",
        "water_requirement": "Moderate, sensitive to waterlogging"
      },
      "diseases": [
        {
          "id": "cotton_leaf_curl",
          "name": "Cotton Leaf Curl Virus (CLCuV)",
          "hindi_name": "कपास का पत्ता मरोड़ रोग",
          "pathogen_type": "Viral (Begomovirus)",
          "severity": "Critical",
          "affected_parts": ["Leaves", "Veins", "Internodes"],
          "symptoms": [
            "Upward or downward curling of leaf margins with vein thickening.",
            "Small leaf-like outgrowths (enations) on the lower surface of main veins.",
            "Extreme stunting and suppressed square/boll formation."
          ],
          "causes": ["Transmitted by whitefly (Bemisia tabaci).", "Proximity to weed reservoirs like Abutilon indicum."],
          "prevention": [
            "Plant approved CLCuV-resistant or tolerant Bt cotton hybrids.",
            "Eradicate weed hosts along field perimeters and irrigation canals.",
            "Sow crop timely (April-May) to evade peak whitefly populations."
          ],
          "ipm_strategy": {
            "cultural": "Avoid excessive nitrogen fertilizers which promote succulent foliage preferred by whiteflies.",
            "biological": "Yellow sticky traps @ 20-25 traps/acre. Conserve Chrysoperla carnea.",
            "mechanical": "Rogue out early infected virus-struck plants within 45 days of sowing.",
            "chemical_advisory": "Vector control when whitefly ETL (6-8 adults/leaf) is reached: Spray Diafenthiuron 50% WP @ 1g/L or Pyriproxyfen 10% EC @ 2ml/L under advice."
          },
          "safety_warning": "Never use synthetic pyrethroids against whiteflies as they cause severe pest resurgence."
        }
      ],
      "pests": [
        {
          "id": "cotton_pink_bollworm",
          "name": "Pink Bollworm (Pectinophora gossypiella)",
          "hindi_name": "गुलाबी सुंडी",
          "symptoms": [
            "'Rosette flowers' where petals are tied together by larval silk webbing.",
            "Premature opening of defective bolls with stained, ruined lint and hollowed seeds."
          ],
          "affected_parts": ["Flower buds", "Squares", "Bolls", "Seeds"],
          "ipm_recommendations": "Strictly adopt crop termination after single flush (no ratoon cotton). Install PBW pheromone traps @ 5/ha for monitoring. Mass trapping with 20-25 traps/ha. Spray Neem oil 1500 ppm @ 3-5ml/L at flowering stage."
        }
      ]
    },
    {
      "id": "apple",
      "name": "Apple",
      "hindi_name": "सेब",
      "scientific_name": "Malus domestica",
      "category": "Horticultural / Fruit",
      "optimal_conditions": {
        "temperature": "10°C - 24°C (requires 800-1200 chilling hours below 7°C)",
        "soil": "Deep, loamy, well-drained soil rich in humus",
        "ph": "5.5 - 6.8",
        "water_requirement": "Moderate, regular throughout growing season"
      },
      "diseases": [
        {
          "id": "apple_scab",
          "name": "Apple Scab (Venturia inaequalis)",
          "hindi_name": "सेब का स्केब रोग",
          "pathogen_type": "Fungal",
          "severity": "Critical",
          "affected_parts": ["Leaves", "Fruits", "Bud scales"],
          "symptoms": [
            "Dull olive-green velvety spots on leaves, turning dark brown to black with age.",
            "Fruit lesions become corky, scab-like, cracked, and distorted, rendering fruit unmarketable."
          ],
          "causes": ["Overwintered fungal pseudothecia on fallen orchard leaf litter.", "Cool, wet spring weather coinciding with bud break and petal fall."],
          "prevention": [
            "Foliar urea spray (5%) on orchard floor right before leaf fall in autumn to hasten leaf decomposition.",
            "Prune canopy regularly to facilitate rapid drying of leaves after rain.",
            "Plant scab-resistant cultivars (e.g., Prima, Priscilla)."
          ],
          "ipm_strategy": {
            "cultural": "Collect and compost or plow under fallen autumn foliage.",
            "biological": "Bio-fungicides like Bacillus subtilis applied during blossom stage.",
            "mechanical": "Remove water sprouts and excessive suckers to open the canopy.",
            "chemical_advisory": "Follow University Horticulture spray calendar: Mancozeb 75% WP @ 2.5g/L or Dodine 65% WP or Difenoconazole 25% EC at recommended phenological stages."
          },
          "safety_warning": "Observe strict Pre-Harvest Intervals (PHIs) to ensure zero toxic chemical residue on harvested apples."
        }
      ],
      "pests": [
        {
          "id": "apple_codling_moth",
          "name": "Codling Moth (Cydia pomonella)",
          "hindi_name": "कोडलिंग मॉथ",
          "symptoms": [
            "'Stings' or entry holes plugged with reddish-brown frass on fruit surface.",
            "Larva feeds directly on core and seeds, causing premature fruit drop."
          ],
          "affected_parts": ["Developing fruitlets", "Mature fruit core"],
          "ipm_recommendations": "Hang pheromone traps for monitoring flight peak. Wrap tree trunks with corrugated cardboard bands in summer to trap pupating larvae; collect and burn bands. Apply Codling Moth Granulovirus (CpGV) or spinosad bio-insecticide."
        }
      ]
    },
    {
      "id": "mango",
      "name": "Mango",
      "hindi_name": "आम",
      "scientific_name": "Mangifera indica",
      "category": "Horticultural / Tropical Fruit",
      "optimal_conditions": {
        "temperature": "24°C - 30°C (frost sensitive)",
        "soil": "Deep, well-drained alluvial or red loamy soil",
        "ph": "5.5 - 7.5",
        "water_requirement": "Moderate (dry spell needed prior to flowering)"
      },
      "diseases": [
        {
          "id": "mango_anthracnose",
          "name": "Anthracnose (Colletotrichum gloeosporioides)",
          "hindi_name": "आम का एन्थ्रेक्नोज (श्याम वर्ण)",
          "pathogen_type": "Fungal",
          "severity": "Severe",
          "affected_parts": ["Leaves", "Blossoms", "Twigs", "Fruits"],
          "symptoms": [
            "Dark brown to black angular necrotic spots on tender young leaves.",
            "Blossom blight: Floral clusters turn black, dry out, and drop off.",
            "'Tear-stain' black streaks and sunken rotten patches on developing and ripe fruits."
          ],
          "causes": ["Warm temperatures (25°C - 30°C) with frequent showers and high humidity (>90%)."],
          "prevention": [
            "Prune overcrowded, dead, and crisscrossing branches after harvest.",
            "Dip harvested mangoes in hot water (52°C for 5 minutes) to suppress post-harvest rot."
          ],
          "ipm_strategy": {
            "cultural": "Maintain orchard hygiene; collect and bury fallen withered flower panicles and leaves.",
            "biological": "Pseudomonas fluorescens foliar spray @ 5g/L.",
            "mechanical": "Prune infected twig tips 5 cm below infected tissue with sanitized shears.",
            "chemical_advisory": "Copper oxychloride 50% WP @ 3g/L or Carbendazim 50% WP @ 1g/L at panicle emergence and fruit set stages."
          },
          "safety_warning": "Do not spray copper formulations during full bloom as it may cause flower drop."
        }
      ],
      "pests": [
        {
          "id": "mango_hopper",
          "name": "Mango Hopper (Idioscopus nitidulus)",
          "hindi_name": "आम का भुनगा / चेपा",
          "symptoms": [
            "Sucking sap from tender panicles and leaves, causing flower withering and severe blossom drop.",
            "Heavy secretion of sticky honeydew fostering dense black sooty mold over foliage."
          ],
          "affected_parts": ["Inflorescence", "Tender flushes"],
          "ipm_recommendations": "Prune dense canopies post-harvest. Spray Azadirachtin 1% (10,000 ppm) @ 2ml/L before flower buds open. If nymph count exceeds 5 hoppers/panicle, apply registered botanical or selective insecticide as advised."
        }
      ]
    },
    {
      "id": "chili",
      "name": "Chili (Hot Pepper)",
      "hindi_name": "मिर्च",
      "scientific_name": "Capsicum annuum",
      "category": "Spices / Solanaceous",
      "optimal_conditions": {
        "temperature": "20°C - 30°C",
        "soil": "Light, well-drained sandy loam or clay loam with high organic content",
        "ph": "6.0 - 7.0",
        "water_requirement": "Moderate, highly intolerant to water stagnation"
      },
      "diseases": [
        {
          "id": "chili_anthracnose_dieback",
          "name": "Anthracnose / Fruit Rot / Dieback (Colletotrichum capsici)",
          "hindi_name": "मिर्च का फल सड़न / डाइबैक रोग",
          "pathogen_type": "Fungal",
          "severity": "Critical",
          "affected_parts": ["Twigs", "Flowers", "Ripe fruits"],
          "symptoms": [
            "Dieback of twigs starting from the tender tip downwards; twigs turn straw-colored and brittle.",
            "Sunken, circular spots on ripening pods with concentric rings of salmon-pink fungal acervuli.",
            "Severely affected chili fruits shrivel, turn bleached white or dirty gray."
          ],
          "causes": ["Infected seed sources.", "Overhead watering, warm humid climate (28°C - 32°C) with persistent cloud cover."],
          "prevention": [
            "Seed treatment with Thiram or Captan @ 3g/kg seed or Trichoderma @ 5g/kg.",
            "Use certified disease-tolerant seeds.",
            "Grow barrier crops like maize to reduce wind-driven spore splash."
          ],
          "ipm_strategy": {
            "cultural": "Avoid sprinkler irrigation; switch to furrow or drip irrigation to keep pods dry.",
            "biological": "Seedling root dip with Pseudomonas fluorescens before transplanting.",
            "mechanical": "Hand-pick and burn infected rotten chilies during harvests.",
            "chemical_advisory": "Prophylactic spray of Mancozeb 75% WP @ 2.5g/L or Azoxystrobin 23% SC @ 1ml/L at flowering and fruit formation as prescribed."
          },
          "safety_warning": "Ensure wearing gloves when working with hot chilies and protective equipment for any spray."
        },
        {
          "id": "chili_leaf_curl",
          "name": "Chili Leaf Curl (Murda Complex)",
          "hindi_name": "मिर्च का मरोड़िया रोग (चूर्दा-मूर्दा)",
          "pathogen_type": "Viral & Pest Complex",
          "severity": "Critical",
          "affected_parts": ["Leaves", "Growing tips"],
          "symptoms": [
            "Upward curling of leaves (boat-shaped) usually caused by thrips feeding.",
            "Downward curling and puckering (inverted boat) caused by mite infestation.",
            "Severe crinkling, reduced leaf size, and aborted floral buds."
          ],
          "causes": ["Joint attack by chili thrips (Scirtothrips dorsalis), yellow mites, and Chilli Leaf Curl Virus."],
          "prevention": [
            "Raise healthy seedlings under 40-mesh insect net.",
            "Intercrop chili with coriander, marigold, or garlic.",
            "Install blue sticky traps for thrips and yellow traps for whiteflies."
          ],
          "ipm_strategy": {
            "cultural": "Keep field free of weed hosts; avoid water stress.",
            "biological": "Spray neem oil 1500 ppm @ 3-5ml/L at 10-day intervals. Release predatory mites (Amblyseius swirskii).",
            "mechanical": "Uproot severely stunted virus-infected plants.",
            "chemical_advisory": "For thrips: Fipronil 5% SC or Spinetoram under guidance. For yellow mites: Spiromesifen 22.9% SC @ 1ml/L."
          },
          "safety_warning": "Strictly follow label directions. Rotate chemical classes to prevent rapid pesticide resistance."
        }
      ],
      "pests": [
        {
          "id": "chili_thrips",
          "name": "Chili Thrips (Scirtothrips dorsalis)",
          "hindi_name": "मिर्च का थ्रिप्स (चूसक कीट)",
          "symptoms": [
            "Slender yellowish insects feeding on leaf undersides, lacerating plant tissue.",
            "Upward curling of leaves, bronzing, and silvery sheen on damaged leaf undersides."
          ],
          "affected_parts": ["Terminal buds", "Young foliage", "Flower calyx"],
          "ipm_recommendations": "Install 15 blue sticky traps/acre. Spray botanical Pongamia pinnata or Neem seed kernel extract (NSKE 5%). Avoid excessive synthetic pyrethroids."
        }
      ]
    }
  ],
  "pests_directory": [
    {
      "id": "stem_borer",
      "name": "Stem Borer",
      "scientific_name": "Scirpophaga incertulas",
      "hindi_name": "तना छेदक कीट",
      "image_url": "/static/images/pests/stem_borer.jpg",
      "identification": "Straw-colored to yellowish moth with dark spot on each forewing; slender yellowish-white larva with brown head.",
      "affected_crops": ["Rice", "Maize", "Sorghum"],
      "symptoms": "Larvae bore into main stems causing 'dead hearts' in vegetative stage and bleached 'whiteheads' in reproductive stage.",
      "severity": "High",
      "biological_control": "Release egg parasitoid Trichogramma japonicum @ 100,000 wasps/ha weekly.",
      "ipm_tips": "Clip seedling tips before transplanting; destroy crop stubbles after harvest; install pheromone traps."
    },
    {
      "id": "whitefly",
      "name": "Whitefly",
      "scientific_name": "Bemisia tabaci",
      "hindi_name": "सफेद मक्खी",
      "image_url": "/static/images/pests/whitefly.jpg",
      "identification": "Minute (1-2 mm) winged insect with snowy white powdery wings and pale yellow body, fluttering in swarms under foliage.",
      "affected_crops": ["Tomato", "Cotton", "Chili", "Potato", "Okra"],
      "symptoms": "Tiny white winged insects feeding under leaves; secretes honeydew causing black sooty mold; major vector of devastating geminiviruses.",
      "severity": "Critical",
      "biological_control": "Spray entomopathogenic fungi Verticillium lecanii or Beauveria bassiana @ 5g/L.",
      "ipm_tips": "Install yellow sticky traps; plant maize/sorghum border windbreaks; avoid over-fertilizing with nitrogen."
    },
    {
      "id": "fall_armyworm",
      "name": "Fall Armyworm",
      "scientific_name": "Spodoptera frugiperda",
      "hindi_name": "फॉल आर्मीवॉर्म",
      "image_url": "/static/images/pests/fall_armyworm.jpg",
      "identification": "Greenish to brownish caterpillar with inverted 'Y' suture on head and four distinct dark dots forming a square on 8th abdominal segment.",
      "affected_crops": ["Maize", "Rice", "Sorghum", "Cotton"],
      "symptoms": "Aggressive whorl feeding, large ragged leaf perforations, copious moist sawdust-like frass.",
      "severity": "Critical",
      "biological_control": "Bacillus thuringiensis (Bt) or Nomuraea rileyi; Trichogramma pretiosum parasitoid.",
      "ipm_tips": "Scout fields twice weekly; place sand/ash in whorls; install solar light traps."
    },
    {
      "id": "aphids",
      "name": "Aphids / Greenfly",
      "scientific_name": "Aphis gossypii / Rhopalosiphum padi",
      "hindi_name": "माहू / चेपा",
      "image_url": "/static/images/pests/aphids.jpg",
      "identification": "Dense colonies of small (1-2.5 mm) soft pear-shaped green, yellow, or black insects with cornicle tubes on abdomen.",
      "affected_crops": ["Wheat", "Cotton", "Tomato", "Chili", "Mustard"],
      "symptoms": "Dense clusters of soft pear-shaped insects on shoots; stunting, curled foliage, and sooty mold.",
      "severity": "Moderate to High",
      "biological_control": "Encourage native ladybird beetles (Coccinella) and hoverfly larvae; spray 5% NSKE.",
      "ipm_tips": "Use reflective silver mulch; spray soap-water solution for small kitchen gardens."
    },
    {
      "id": "thrips",
      "name": "Chili / Onion Thrips",
      "scientific_name": "Scirtothrips dorsalis / Thrips tabaci",
      "hindi_name": "थ्रिप्स",
      "image_url": "/static/images/pests/thrips.jpg",
      "identification": "Slender, extremely microscopic (0.5-1.5 mm) yellow to brown insects with fringed hair-like wings, rasping plant cell sap.",
      "affected_crops": ["Chili", "Cotton", "Tomato", "Onion"],
      "symptoms": "Leaves curl upward into boat shape; silvery patches on underside; scarred flower buds.",
      "severity": "High",
      "biological_control": "Release predatory mites Amblyseius; spray Azadirachtin 10000 ppm @ 2ml/L.",
      "ipm_tips": "Install blue sticky traps (more attractive to thrips than yellow); maintain balanced soil moisture."
    },
    {
      "id": "pink_bollworm",
      "name": "Pink Bollworm",
      "scientific_name": "Pectinophora gossypiella",
      "hindi_name": "गुलाबी सुंडी",
      "image_url": "/static/images/pests/pink_bollworm.jpg",
      "identification": "Grayish-brown small moth; larvae mature into distinct bright pinkish caterpillars that feed inside cotton bolls.",
      "affected_crops": ["Cotton"],
      "symptoms": "Rosetted flowers, pierced young bolls, stained lint, destroyed seeds inside bolls.",
      "severity": "Critical",
      "biological_control": "Trichogramma bactrae releases; Gossyplure pheromone mating disruption.",
      "ipm_tips": "Avoid ratoon cotton; destroy gin trash; monitor pheromone trap catches daily."
    }
  ]
};
