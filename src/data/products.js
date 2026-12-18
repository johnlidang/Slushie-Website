export const FALLBACK_PRODUCTS = [
  // =========================================================================
  // CONCENTRATES & SYRUPS (CASE PACKS)
  // =========================================================================
  {
    id: 'conc-blue-razz-100',
    sku: 'TBD-FJ-BR100',
    category: 'concentrates',
    name: 'Blue Raspberry 100% Fruit Juice Slushie Base',
    shortDesc:
      'USDA Smart Snacks compliant 100% fruit juice concentrate with natural flavors and zero added sugar. Top seller for elementary and middle school lunch lines.',
    image: '/images/concentrate-blue-raspberry.jpg',
    unitLabel: 'Case',
    unitPlural: 'Cases',
    basePrice: 84.0,
    smartSnacks: true,
    stockQuantity: 48,
    reorderPoint: 15,
    badges: ['100% Fruit Juice', 'USDA Smart Snacks'],
    stockStatus: 'In Stock — Elk Grove Hub',
    quickSpecs: [
      { label: 'Case Pack', value: '6 × 0.5 Gal' },
      { label: 'Servings / Case', value: '240 (8 oz)' },
      { label: 'Cost / Serving', value: '$0.35' },
    ],
    specs: [
      { label: 'Case Size', value: '6 × 0.5-Gallon Cartons (3.0 Gal Concentrate)' },
      { label: 'Mix Ratio', value: '4:1 (4 Parts Water : 1 Part Concentrate)' },
      { label: 'Finished Yield', value: '15.0 Gallons (1,920 fl oz)' },
      { label: 'Servings per Case', value: '240 servings (8 oz) or 480 servings (4 oz)' },
      { label: 'USDA Crediting', value: '1/2 Cup Fruit Credit per 4 fl oz • Smart Snacks Compliant' },
      { label: 'Nutrition Notes', value: '100% Juice Blend, No Added Sugar, No High-Fructose Corn Syrup' },
      { label: 'Shelf Life', value: '12 Months Ambient Unopened (Shelf-Stable)' },
      { label: 'Case Weight', value: '29 lbs' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 4, discountPct: 0, label: '1–4 Cases' },
      { minQty: 5, maxQty: 9, discountPct: 6, label: '5–9 Cases (Save 6%)' },
      { minQty: 10, maxQty: null, discountPct: 12, label: '10+ Cases (Save 12%)' },
    ],
  },
  {
    id: 'conc-strawberry-100',
    sku: 'TBD-FJ-SB100',
    category: 'concentrates',
    name: 'Strawberry Banana 100% Fruit Juice Slushie Base',
    shortDesc:
      'Smooth, naturally sweet 100% fruit juice slushie concentrate formulated for K-12 meal programs. Smooth freeze consistency with no artificial dyes.',
    image: '/images/concentrate-strawberry.jpg',
    unitLabel: 'Case',
    unitPlural: 'Cases',
    basePrice: 86.0,
    smartSnacks: true,
    stockQuantity: 42,
    reorderPoint: 15,
    badges: ['100% Fruit Juice', 'USDA Smart Snacks'],
    stockStatus: 'In Stock — Elk Grove Hub',
    quickSpecs: [
      { label: 'Case Pack', value: '6 × 0.5 Gal' },
      { label: 'Servings / Case', value: '240 (8 oz)' },
      { label: 'Cost / Serving', value: '$0.36' },
    ],
    specs: [
      { label: 'Case Size', value: '6 × 0.5-Gallon Cartons (3.0 Gal Concentrate)' },
      { label: 'Mix Ratio', value: '4:1 (4 Parts Water : 1 Part Concentrate)' },
      { label: 'Finished Yield', value: '15.0 Gallons (1,920 fl oz)' },
      { label: 'Servings per Case', value: '240 servings (8 oz) or 480 servings (4 oz)' },
      { label: 'USDA Crediting', value: '1/2 Cup Fruit Credit per 4 fl oz • Smart Snacks Compliant' },
      { label: 'Nutrition Notes', value: '100% Fruit Juice, Natural Color (Vegetable Juice), Gluten-Free' },
      { label: 'Shelf Life', value: '12 Months Ambient Unopened' },
      { label: 'Case Weight', value: '29 lbs' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 4, discountPct: 0, label: '1–4 Cases' },
      { minQty: 5, maxQty: 9, discountPct: 6, label: '5–9 Cases (Save 6%)' },
      { minQty: 10, maxQty: null, discountPct: 12, label: '10+ Cases (Save 12%)' },
    ],
  },
  {
    id: 'conc-mango-100',
    sku: 'TBD-FJ-MG100',
    category: 'concentrates',
    name: 'Tropical Mango 100% Fruit Juice Slushie Base',
    shortDesc:
      'Bright California-favorite mango juice blend engineered for fast freeze recovery during peak high-school lunch rushes. Full Smart Snacks documentation included.',
    image: '/images/concentrate-mango.jpg',
    unitLabel: 'Case',
    unitPlural: 'Cases',
    basePrice: 88.0,
    smartSnacks: true,
    stockQuantity: 36,
    reorderPoint: 15,
    badges: ['100% Fruit Juice', 'USDA Smart Snacks'],
    stockStatus: 'In Stock — Elk Grove Hub',
    quickSpecs: [
      { label: 'Case Pack', value: '6 × 0.5 Gal' },
      { label: 'Servings / Case', value: '240 (8 oz)' },
      { label: 'Cost / Serving', value: '$0.37' },
    ],
    specs: [
      { label: 'Case Size', value: '6 × 0.5-Gallon Cartons (3.0 Gal Concentrate)' },
      { label: 'Mix Ratio', value: '4:1 (4 Parts Water : 1 Part Concentrate)' },
      { label: 'Finished Yield', value: '15.0 Gallons (1,920 fl oz)' },
      { label: 'Servings per Case', value: '240 servings (8 oz) or 480 servings (4 oz)' },
      { label: 'USDA Crediting', value: '1/2 Cup Fruit Credit per 4 fl oz • Smart Snacks Compliant' },
      { label: 'Nutrition Notes', value: '100% Juice Blend, Vitamin C Fortified, Allergen-Free' },
      { label: 'Shelf Life', value: '12 Months Ambient Unopened' },
      { label: 'Case Weight', value: '29.5 lbs' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 4, discountPct: 0, label: '1–4 Cases' },
      { minQty: 5, maxQty: 9, discountPct: 6, label: '5–9 Cases (Save 6%)' },
      { minQty: 10, maxQty: null, discountPct: 12, label: '10+ Cases (Save 12%)' },
    ],
  },
  {
    id: 'conc-cherry-100',
    sku: 'TBD-FJ-WC100',
    category: 'concentrates',
    name: 'Wild Cherry 100% Fruit Juice Slushie Base',
    shortDesc:
      'Crisp, tart wild cherry 100% fruit juice concentrate with rich color and smooth granita texture. Ideal for middle and high school a la carte service.',
    image: '/images/concentrate-cherry.jpg',
    unitLabel: 'Case',
    unitPlural: 'Cases',
    basePrice: 84.0,
    smartSnacks: true,
    stockQuantity: 34,
    reorderPoint: 15,
    badges: ['100% Fruit Juice', 'USDA Smart Snacks'],
    stockStatus: 'In Stock — Elk Grove Hub',
    quickSpecs: [
      { label: 'Case Pack', value: '6 × 0.5 Gal' },
      { label: 'Servings / Case', value: '240 (8 oz)' },
      { label: 'Cost / Serving', value: '$0.35' },
    ],
    specs: [
      { label: 'Case Size', value: '6 × 0.5-Gallon Cartons (3.0 Gal Concentrate)' },
      { label: 'Mix Ratio', value: '4:1 (4 Parts Water : 1 Part Concentrate)' },
      { label: 'Finished Yield', value: '15.0 Gallons (1,920 fl oz)' },
      { label: 'Servings per Case', value: '240 servings (8 oz) or 480 servings (4 oz)' },
      { label: 'USDA Crediting', value: '1/2 Cup Fruit Credit per 4 fl oz • Smart Snacks Compliant' },
      { label: 'Nutrition Notes', value: '100% Fruit Juice, Zero Added Sugars, Dye-Free' },
      { label: 'Shelf Life', value: '12 Months Ambient Unopened' },
      { label: 'Case Weight', value: '29 lbs' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 4, discountPct: 0, label: '1–4 Cases' },
      { minQty: 5, maxQty: 9, discountPct: 6, label: '5–9 Cases (Save 6%)' },
      { minQty: 10, maxQty: null, discountPct: 12, label: '10+ Cases (Save 12%)' },
    ],
  },
  {
    id: 'conc-blue-razz-classic',
    sku: 'TBD-SY-BR51',
    category: 'concentrates',
    name: 'Classic Blue Raspberry Slushie Syrup (5:1)',
    shortDesc:
      'High-yield 5:1 concession slushie syrup designed for athletic boosters, evening events, and fundraising stands with ultra-low per-cup cost.',
    image: '/images/concentrate-blue-raspberry.jpg',
    unitLabel: 'Case',
    unitPlural: 'Cases',
    basePrice: 68.0,
    smartSnacks: false,
    stockQuantity: 60,
    reorderPoint: 15,
    badges: ['High-Yield 5:1', 'Athletics & Events'],
    stockStatus: 'In Stock — Elk Grove Hub',
    quickSpecs: [
      { label: 'Case Pack', value: '4 × 1 Gal' },
      { label: 'Servings / Case', value: '384 (8 oz)' },
      { label: 'Cost / Serving', value: '$0.18' },
    ],
    specs: [
      { label: 'Case Size', value: '4 × 1-Gallon HDPE Jugs (4.0 Gal Syrup)' },
      { label: 'Mix Ratio', value: '5:1 (5 Parts Water : 1 Part Syrup)' },
      { label: 'Finished Yield', value: '24.0 Gallons (3,072 fl oz)' },
      { label: 'Servings per Case', value: '384 servings (8 oz) or 256 servings (12 oz)' },
      { label: 'Recommended Use', value: 'High School Athletics, Concession Stands, After-School Events' },
      { label: 'Brix Target', value: '13.5°–14.5° Brix for Optimal Freeze Protection' },
      { label: 'Shelf Life', value: '18 Months Ambient Unopened' },
      { label: 'Case Weight', value: '43 lbs' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 4, discountPct: 0, label: '1–4 Cases' },
      { minQty: 5, maxQty: 9, discountPct: 6, label: '5–9 Cases (Save 6%)' },
      { minQty: 10, maxQty: null, discountPct: 12, label: '10+ Cases (Save 12%)' },
    ],
  },
  {
    id: 'conc-mango-chamoy-classic',
    sku: 'TBD-SY-MC51',
    category: 'concentrates',
    name: 'Mango Fiesta Concession Slushie Syrup (5:1)',
    shortDesc:
      'Bold, sweet-tangy mango slushie syrup built for Northern California stadium concessions and school fundraisers. Pairs easily with Tajín or chamoy toppings.',
    image: '/images/concentrate-mango.jpg',
    unitLabel: 'Case',
    unitPlural: 'Cases',
    basePrice: 72.0,
    smartSnacks: false,
    stockQuantity: 52,
    reorderPoint: 15,
    badges: ['High-Yield 5:1', 'Athletics & Events'],
    stockStatus: 'In Stock — Elk Grove Hub',
    quickSpecs: [
      { label: 'Case Pack', value: '4 × 1 Gal' },
      { label: 'Servings / Case', value: '384 (8 oz)' },
      { label: 'Cost / Serving', value: '$0.19' },
    ],
    specs: [
      { label: 'Case Size', value: '4 × 1-Gallon HDPE Jugs (4.0 Gal Syrup)' },
      { label: 'Mix Ratio', value: '5:1 (5 Parts Water : 1 Part Syrup)' },
      { label: 'Finished Yield', value: '24.0 Gallons (3,072 fl oz)' },
      { label: 'Servings per Case', value: '384 servings (8 oz) or 256 servings (12 oz)' },
      { label: 'Recommended Use', value: 'Concession Stands, Student Store Events, Summer Programs' },
      { label: 'Brix Target', value: '13.5°–14.5° Brix' },
      { label: 'Shelf Life', value: '18 Months Ambient Unopened' },
      { label: 'Case Weight', value: '43 lbs' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 4, discountPct: 0, label: '1–4 Cases' },
      { minQty: 5, maxQty: 9, discountPct: 6, label: '5–9 Cases (Save 6%)' },
      { minQty: 10, maxQty: null, discountPct: 12, label: '10+ Cases (Save 12%)' },
    ],
  },

  // =========================================================================
  // COMMERCIAL SLUSHIE MACHINES
  // =========================================================================
  {
    id: 'mach-vf100-single',
    sku: 'TBD-EQ-100S',
    category: 'machines',
    name: 'TB-100 Single-Bowl Commercial Slushie Machine',
    shortDesc:
      'Compact 3.2-gallon countertop granita freezer engineered for elementary campuses, snack bars, and satellite serving lines with tight counter footprints.',
    image: '/images/machine-single.jpg',
    unitLabel: 'Unit',
    unitPlural: 'Units',
    basePrice: 1695.0,
    smartSnacks: false,
    stockQuantity: 7,
    reorderPoint: 3,
    badges: ['NSF / UL Listed', '115V Plug & Play'],
    stockStatus: 'Ships in 24–48 Hrs — Elk Grove',
    quickSpecs: [
      { label: 'Capacity', value: '1 × 3.2 Gal (12L)' },
      { label: 'Electrical', value: '115V / 6.5A' },
      { label: 'Output', value: '~95 cups / hr' },
    ],
    specs: [
      { label: 'Hopper Configuration', value: 'Single Bowl — 3.2 Gallon (12L) BPA-Free Polycarbonate' },
      { label: 'Hourly Output', value: 'Up to 95 servings/hr (8 oz) after initial 45-min freeze' },
      { label: 'Electrical', value: '115V / 60Hz / 6.5 Amps • Standard NEMA 5-15P Plug' },
      { label: 'Dimensions (W × D × H)', value: '11.0" W × 21.0" D × 32.0" H' },
      { label: 'Net Weight', value: '62 lbs' },
      { label: 'Controls & Modes', value: 'Slush Freeze Mode, Overnight Refrigerated Standby Mode, LED Lid' },
      { label: 'Certifications', value: 'NSF-6 Sanitary Listed, UL / cUL Commercial Certified' },
      { label: 'Warranty & Service', value: '2-Year Parts & Labor • 5-Year Compressor • Elk Grove Local Techs' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 1, discountPct: 0, label: '1 Unit' },
      { minQty: 2, maxQty: 4, discountPct: 5, label: '2–4 Units (Save 5%)' },
      { minQty: 5, maxQty: null, discountPct: 9, label: '5+ District Rollout (Save 9%)' },
    ],
  },
  {
    id: 'mach-vf200-double',
    sku: 'TBD-EQ-200D',
    category: 'machines',
    name: 'TB-200 Double-Bowl Commercial Slushie Machine',
    shortDesc:
      'Our most popular K-12 school cafeteria unit. Dual independent 3.2-gallon bowls let you serve two 100% fruit juice flavors simultaneously on a standard 15A outlet.',
    image: '/images/machine-double.jpg',
    unitLabel: 'Unit',
    unitPlural: 'Units',
    basePrice: 2495.0,
    smartSnacks: false,
    stockQuantity: 9,
    reorderPoint: 3,
    badges: ['Most Popular K-12', 'NSF / UL Listed'],
    stockStatus: 'In Stock — Elk Grove Warehouse',
    quickSpecs: [
      { label: 'Capacity', value: '2 × 3.2 Gal (24L)' },
      { label: 'Electrical', value: '115V / 11A' },
      { label: 'Output', value: '~190 cups / hr' },
    ],
    specs: [
      { label: 'Hopper Configuration', value: 'Double Bowl — 2 × 3.2 Gallon (24L Total) Independent Controls' },
      { label: 'Hourly Output', value: 'Up to 190 servings/hr (8 oz) continuous lunch service' },
      { label: 'Electrical', value: '115V / 60Hz / 11.0 Amps • Standard NEMA 5-15P Plug' },
      { label: 'Dimensions (W × D × H)', value: '16.0" W × 21.0" D × 32.0" H' },
      { label: 'Net Weight', value: '106 lbs' },
      { label: 'Sanitation Design', value: 'Tool-Free Bowl Removal, Stainless Evaporator, Lockable Lids' },
      { label: 'Certifications', value: 'NSF-6 Sanitary Listed, UL / cUL Commercial Certified' },
      { label: 'Warranty & Service', value: '2-Year Parts & Labor • 5-Year Compressor • Free Elk Grove Setup' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 1, discountPct: 0, label: '1 Unit' },
      { minQty: 2, maxQty: 4, discountPct: 5, label: '2–4 Units (Save 5%)' },
      { minQty: 5, maxQty: null, discountPct: 9, label: '5+ District Rollout (Save 9%)' },
    ],
  },
  {
    id: 'mach-vf300-triple',
    sku: 'TBD-EQ-300T',
    category: 'machines',
    name: 'TB-300 Triple-Bowl High-Volume Slushie Machine',
    shortDesc:
      'Heavy-duty 3-bowl commercial freezer built for large comprehensive high schools (1,500+ students). Rapid freeze recovery handles back-to-back lunch bells effortlessly.',
    image: '/images/machine-triple.jpg',
    unitLabel: 'Unit',
    unitPlural: 'Units',
    basePrice: 3295.0,
    smartSnacks: false,
    stockQuantity: 5,
    reorderPoint: 3,
    badges: ['High-School Volume', 'NSF / UL Listed'],
    stockStatus: 'In Stock — Elk Grove Warehouse',
    quickSpecs: [
      { label: 'Capacity', value: '3 × 3.2 Gal (36L)' },
      { label: 'Electrical', value: '115V / 14.5A' },
      { label: 'Output', value: '~285 cups / hr' },
    ],
    specs: [
      { label: 'Hopper Configuration', value: 'Triple Bowl — 3 × 3.2 Gallon (36L Total) Independent Controls' },
      { label: 'Hourly Output', value: 'Up to 285 servings/hr (8 oz) high-throughput dispensing' },
      { label: 'Electrical', value: '115V / 60Hz / 14.5 Amps • Dedicated 20A Circuit (NEMA 5-20P)' },
      { label: 'Dimensions (W × D × H)', value: '24.0" W × 21.0" D × 32.0" H' },
      { label: 'Net Weight', value: '148 lbs' },
      { label: 'Cooling System', value: 'High-Efficiency R290 Natural Refrigerant + Dual Condenser Fans' },
      { label: 'Certifications', value: 'NSF-6 Sanitary Listed, UL / cUL Commercial Certified' },
      { label: 'Warranty & Service', value: '2-Year Parts & Labor • 5-Year Compressor • Loaner Unit Program' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 1, discountPct: 0, label: '1 Unit' },
      { minQty: 2, maxQty: 4, discountPct: 5, label: '2–4 Units (Save 5%)' },
      { minQty: 5, maxQty: null, discountPct: 9, label: '5+ District Rollout (Save 9%)' },
    ],
  },

  // =========================================================================
  // CUPS, STRAWS & PARTS
  // =========================================================================
  {
    id: 'sup-cups-12oz',
    sku: 'TBD-SP-CUP12',
    category: 'supplies',
    name: '12 oz Clear PET Slushie Cups & Dome Lids Combo',
    shortDesc:
      'Crack-resistant crystal-clear PET cups paired with snap-fit wide-hole dome lids. Recyclable #1 PET with fill-line marking for consistent 8 oz K-12 portion control.',
    image: '/images/supplies-cups.jpg',
    unitLabel: 'Case',
    unitPlural: 'Cases',
    basePrice: 98.0,
    smartSnacks: false,
    stockQuantity: 75,
    reorderPoint: 15,
    badges: ['Portion-Line Marked', '1,000 Sets / Case'],
    stockStatus: 'In Stock — Elk Grove Hub',
    quickSpecs: [
      { label: 'Pack Size', value: '1,000 Sets' },
      { label: 'Unit Cost', value: '$0.10 / set' },
      { label: 'Material', value: 'Clear #1 PET' },
    ],
    specs: [
      { label: 'Case Pack', value: '1,000 Clear 12 oz Cups + 1,000 Wide-Hole Dome Lids' },
      { label: 'Inner Sleeve Pack', value: '20 Sleeves × 50 Cups + 20 Sleeves × 50 Lids' },
      { label: 'Cost per Cup & Lid Set', value: '$0.098 per set (base tier)' },
      { label: 'Material', value: 'BPA-Free Crystal-Clear #1 Recyclable PET Plastic' },
      { label: 'Portion Aid', value: 'Subtle 8 fl oz fill-line ring for USDA Smart Snacks compliance' },
      { label: 'Case Weight', value: '31 lbs' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 4, discountPct: 0, label: '1–4 Cases' },
      { minQty: 5, maxQty: 9, discountPct: 6, label: '5–9 Cases (Save 6%)' },
      { minQty: 10, maxQty: null, discountPct: 10, label: '10+ Cases (Save 10%)' },
    ],
  },
  {
    id: 'sup-straws-spoon',
    sku: 'TBD-SP-STR2K',
    category: 'supplies',
    name: '8" Jumbo Individually Wrapped Spoon Straws',
    shortDesc:
      'Sanitary paper-wrapped wide-bore slushie spoon straws in bright assorted colors. Meets California K-12 school cafeteria hygiene standards.',
    image: '/images/supplies-straws.jpg',
    unitLabel: 'Case',
    unitPlural: 'Cases',
    basePrice: 34.0,
    smartSnacks: false,
    stockQuantity: 90,
    reorderPoint: 15,
    badges: ['Individually Wrapped', '2,000 / Case'],
    stockStatus: 'In Stock — Elk Grove Hub',
    quickSpecs: [
      { label: 'Pack Size', value: '2,000 / Case' },
      { label: 'Unit Cost', value: '$0.017 / straw' },
      { label: 'Length', value: '8" Jumbo Bore' },
    ],
    specs: [
      { label: 'Case Pack', value: '2,000 Spoon Straws (4 Dispenser Boxes × 500)' },
      { label: 'Dimensions', value: '8.0" Length × 7mm Wide-Bore Diameter' },
      { label: 'Sanitation', value: '100% Individually Paper-Wrapped for Student Self-Service' },
      { label: 'Colors', value: 'Assorted Blue, Red, Yellow, and Green' },
      { label: 'Compatibility', value: 'Fits 8 oz, 12 oz, and 16 oz Dome Lid Cups' },
      { label: 'Case Weight', value: '8.5 lbs' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 4, discountPct: 0, label: '1–4 Cases' },
      { minQty: 5, maxQty: 9, discountPct: 6, label: '5–9 Cases (Save 6%)' },
      { minQty: 10, maxQty: null, discountPct: 10, label: '10+ Cases (Save 10%)' },
    ],
  },
  {
    id: 'sup-gasket-kit',
    sku: 'TBD-PT-GSK12',
    category: 'supplies',
    name: 'Commercial Bowl Seal & Gasket Maintenance Kit',
    shortDesc:
      'Preventative semester maintenance kit for single, double, and triple-bowl 12L slushie dispensers. Prevents leaks and extends compressor & auger life.',
    image: '/images/supplies-gasket-kit.jpg',
    unitLabel: 'Kit',
    unitPlural: 'Kits',
    basePrice: 49.0,
    smartSnacks: false,
    stockQuantity: 32,
    reorderPoint: 8,
    badges: ['NSF H1 Food-Grade', 'OEM Fit'],
    stockStatus: 'In Stock — Elk Grove Hub',
    quickSpecs: [
      { label: 'Contents', value: '4-Piece Kit' },
      { label: 'Fits Models', value: 'TB-100/200/300' },
      { label: 'Recommended', value: '1 Kit / Bowl / Yr' },
    ],
    specs: [
      { label: 'Kit Contents', value: '1× Main Silicone Bowl Gasket, 2× Piston O-Rings, 1× Auger Spring, 1× 4 oz NSF H1 Food-Grade Lube' },
      { label: 'Machine Compatibility', value: 'Fits TB-100, TB-200, TB-300 & Standard 12L Commercial Slushie Hoppers' },
      { label: 'Material Grade', value: 'FDA & NSF Food-Contact Certified Silicone & EPDM' },
      { label: 'Maintenance Cycle', value: 'Replace every 6–12 months per active bowl to prevent syrup seepage' },
      { label: 'Installation Time', value: 'Under 5 minutes — no specialty tools required' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 3, discountPct: 0, label: '1–3 Kits' },
      { minQty: 4, maxQty: null, discountPct: 10, label: '4+ Kits (Save 10%)' },
    ],
  },
];

let activeProducts = [...FALLBACK_PRODUCTS];
const catalogListeners = new Set();

export function getProducts() {
  return activeProducts;
}

export function setActiveProducts(nextProducts) {
  activeProducts = Array.isArray(nextProducts) ? nextProducts : [...FALLBACK_PRODUCTS];
  for (const listener of catalogListeners) {
    listener(activeProducts);
  }
}

export function subscribeProducts(listener) {
  catalogListeners.add(listener);
  return () => catalogListeners.delete(listener);
}

export function getProductById(id) {
  return activeProducts.find((p) => p.id === id) || null;
}

export function getActiveTier(product, quantity) {
  const tiers = product.bulkTiers || [];
  let matched = tiers[0] || { minQty: 1, maxQty: null, discountPct: 0, label: 'Standard' };
  for (const tier of tiers) {
    if (quantity >= tier.minQty) {
      matched = tier;
    }
  }
  return matched;
}

export function getEffectiveUnitPrice(product, quantity) {
  const tier = getActiveTier(product, quantity);
  const multiplier = 1 - (tier.discountPct || 0) / 100;
  return Math.round(product.basePrice * multiplier * 100) / 100;
}

export function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}
