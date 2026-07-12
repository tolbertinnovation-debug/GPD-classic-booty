/* ============================================================
   GPD Classic Booty — Catalog & content data
   Product imagery is generated as inline SVG (zero network
   requests, instant loading, works offline in the PWA).
   ============================================================ */

const GPD = window.GPD = window.GPD || {};

GPD.CATEGORIES = [
  { id: "mens-clothing",   name: "Men's Clothing",  glyph: "shirt",   tint: ["#2b2b28", "#52514e"] },
  { id: "womens-clothing", name: "Women's Clothing",glyph: "dress",   tint: ["#7a2440", "#b0577a"] },
  { id: "shoes",           name: "Shoes",           glyph: "shoe",    tint: ["#4a3016", "#8a6a3a"] },
  { id: "sneakers",        name: "Sneakers",        glyph: "sneaker", tint: ["#16324a", "#3a6a8a"] },
  { id: "bags",            name: "Bags",            glyph: "bag",     tint: ["#5a3a10", "#a87900"] },
  { id: "watches",         name: "Watches",         glyph: "watch",   tint: ["#101820", "#3a4a5a"] },
  { id: "jewelry",         name: "Jewelry",         glyph: "gem",     tint: ["#6a4a00", "#c9a227"] },
  { id: "beauty",          name: "Beauty Products", glyph: "beauty",  tint: ["#7a1f4a", "#c05a8a"] },
  { id: "sportswear",      name: "Sportswear",      glyph: "sport",   tint: ["#0e3a2a", "#2a7a5a"] },
  { id: "accessories",     name: "Accessories",     glyph: "glasses", tint: ["#33322e", "#6a6860"] }
];

/* Glyph paths drawn on a 100x100 viewBox — minimalist fashion silhouettes */
GPD.GLYPHS = {
  shirt:   "M35 18 L25 24 L12 40 L22 50 L28 43 L28 84 L72 84 L72 43 L78 50 L88 40 L75 24 L65 18 Q50 30 35 18 Z",
  dress:   "M40 14 L46 24 L54 24 L60 14 L56 34 L70 82 Q50 92 30 82 L44 34 Z",
  shoe:    "M14 62 Q30 58 40 46 Q46 40 52 44 Q60 50 72 54 Q86 58 88 66 L88 72 L14 72 Z",
  sneaker: "M12 60 Q26 58 36 46 Q42 40 48 44 Q58 52 74 55 Q88 58 90 66 L90 72 L12 72 Z M12 66 L90 66",
  bag:     "M30 40 L70 40 L76 84 L24 84 Z M38 40 Q38 22 50 22 Q62 22 62 40",
  watch:   "M40 12 L60 12 L62 30 L38 30 Z M40 88 L60 88 L62 70 L38 70 Z M50 30 A20 20 0 1 1 49.9 30 Z M50 40 L50 52 L58 56",
  gem:     "M30 26 L70 26 L86 46 L50 84 L14 46 Z M30 26 L50 46 L70 26 M14 46 L50 46 L86 46 M50 46 L50 84",
  beauty:  "M42 46 L58 46 L58 86 L42 86 Z M45 46 L45 22 Q50 16 55 22 L55 46",
  sport:   "M30 20 L70 20 L74 34 L58 38 L58 84 L42 84 L42 38 L26 34 Z",
  glasses: "M12 46 L88 46 M20 46 A14 14 0 1 0 48 46 A14 14 0 1 0 20 46 M52 46 A14 14 0 1 0 80 46 A14 14 0 1 0 52 46"
};

/* Build a premium-looking SVG product image as a data URI.
   variant shifts the gradient/composition so each product gets
   a multi-image gallery. */
GPD.productImage = function (p, variant = 0) {
  const cat = GPD.CATEGORIES.find(c => c.id === p.category) || GPD.CATEGORIES[0];
  const [c1, c2] = p.tint || cat.tint;
  const glyph = GPD.GLYPHS[cat.glyph];
  const angles = [[0,0,1,1],[1,0,0,1],[0,1,1,0]][variant % 3];
  const scale = [1, 1.25, 0.85][variant % 3];
  const initials = p.name.split(" ").slice(0, 2).map(w => w[0]).join("");
  const svg =
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
<defs>
<linearGradient id="bg" x1="${angles[0]}" y1="${angles[1]}" x2="${angles[2]}" y2="${angles[3]}">
<stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
</linearGradient>
<linearGradient id="au" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#e6c76a"/><stop offset="1" stop-color="#a87900"/>
</linearGradient>
</defs>
<rect width="400" height="500" fill="url(#bg)"/>
<circle cx="${330 - variant * 40}" cy="90" r="150" fill="rgba(255,255,255,0.06)"/>
<circle cx="70" cy="${430 - variant * 30}" r="110" fill="rgba(0,0,0,0.12)"/>
<g transform="translate(200 235) scale(${(2.6 * scale).toFixed(2)}) translate(-50 -50)">
<path d="${glyph}" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.85)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd"/>
</g>
<rect x="20" y="20" width="360" height="460" fill="none" stroke="rgba(230,199,106,0.5)" stroke-width="1.5"/>
<text x="200" y="440" font-family="Georgia, serif" font-size="21" fill="#fff" text-anchor="middle" opacity="0.95">${p.name}</text>
<text x="200" y="464" font-family="sans-serif" font-size="10.5" letter-spacing="4" fill="url(#au)" text-anchor="middle">GPD CLASSIC BOOTY</text>
<text x="46" y="58" font-family="Georgia, serif" font-size="26" fill="rgba(230,199,106,0.9)">${initials}</text>
</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
};

/* Lifestyle banner image (hero / collections / blog / lookbook) */
GPD.bannerImage = function (title, c1, c2, w = 800, h = 600) {
  const svg =
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#bg)"/>
<circle cx="${w * 0.82}" cy="${h * 0.2}" r="${h * 0.45}" fill="rgba(230,199,106,0.14)"/>
<circle cx="${w * 0.12}" cy="${h * 0.9}" r="${h * 0.35}" fill="rgba(0,0,0,0.18)"/>
<path d="M0 ${h * 0.72} Q ${w * 0.3} ${h * 0.55} ${w * 0.55} ${h * 0.7} T ${w} ${h * 0.62} L ${w} ${h} L 0 ${h} Z" fill="rgba(10,10,10,0.25)"/>
<text x="${w / 2}" y="${h / 2}" font-family="Georgia, serif" font-size="${Math.round(h / 11)}" fill="rgba(255,255,255,0.9)" text-anchor="middle">${title}</text>
<text x="${w / 2}" y="${h / 2 + h / 9}" font-family="sans-serif" font-size="${Math.round(h / 32)}" letter-spacing="6" fill="rgba(230,199,106,0.95)" text-anchor="middle">GPD CLASSIC BOOTY</text>
</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
};

const SIZES_CLOTH = ["XS", "S", "M", "L", "XL", "XXL"];
const SIZES_SHOE = ["38", "39", "40", "41", "42", "43", "44", "45"];
const ONE_SIZE = ["One Size"];

/* ------------------------------------------------------------------
   PRODUCT CATALOG — 48 products across 10 categories
   ------------------------------------------------------------------ */
GPD.PRODUCTS = [
  // ---- Men's Clothing ----
  { id: "m1", name: "Signature Gold-Trim Blazer", category: "mens-clothing", price: 189, oldPrice: 249, rating: 4.8, reviews: 124, badge: "best", stock: 32,
    colors: ["Black", "Navy", "Charcoal"], sizes: SIZES_CLOTH, tint: ["#1a1a1a", "#3a3a36"],
    desc: "A sharply tailored blazer in Italian stretch wool with signature gold-tone buttons. Cut slim through the shoulder with a soft, unstructured drape — boardroom by day, rooftop by night.",
    specs: { Material: "78% Wool, 20% Polyamide, 2% Elastane", Fit: "Slim tailored", Care: "Dry clean only", Origin: "Made in Portugal" }, tags: ["formal", "premium", "men"] },
  { id: "m2", name: "Classic Oxford Shirt", category: "mens-clothing", price: 59, oldPrice: 79, rating: 4.6, reviews: 210, badge: "sale", stock: 120,
    colors: ["White", "Sky Blue", "Black"], sizes: SIZES_CLOTH, tint: ["#3a4a5a", "#7a92a8"],
    desc: "The forever shirt. Breathable 100% cotton oxford with a button-down collar, mother-of-pearl buttons and a tailored yet easy fit.",
    specs: { Material: "100% Cotton Oxford", Fit: "Regular", Care: "Machine wash 30°C", Origin: "Made in Turkey" }, tags: ["casual", "men", "office"] },
  { id: "m3", name: "Heritage Slim Chinos", category: "mens-clothing", price: 72, oldPrice: null, rating: 4.5, reviews: 98, badge: "new", stock: 86,
    colors: ["Khaki", "Black", "Olive"], sizes: SIZES_CLOTH, tint: ["#5a4a2a", "#8a7a4a"],
    desc: "Garment-dyed stretch chinos with a clean tapered leg. Soft brushed-twill hand feel that gets better with every wear.",
    specs: { Material: "97% Cotton, 3% Elastane", Fit: "Slim taper", Care: "Machine wash cold", Origin: "Made in Vietnam" }, tags: ["casual", "men"] },
  { id: "m4", name: "Midnight Cashmere Sweater", category: "mens-clothing", price: 145, oldPrice: 185, rating: 4.9, reviews: 67, badge: "best", stock: 24,
    colors: ["Midnight", "Camel", "Grey Marl"], sizes: SIZES_CLOTH, tint: ["#101828", "#2a3a58"],
    desc: "Pure Grade-A Mongolian cashmere, knitted in a classic crew neck. Feather-light warmth and an unmistakably luxurious hand.",
    specs: { Material: "100% Cashmere", Fit: "Regular", Care: "Hand wash / dry flat", Origin: "Made in Mongolia" }, tags: ["premium", "men", "winter"] },
  { id: "m5", name: "Urban Bomber Jacket", category: "mens-clothing", price: 119, oldPrice: 159, rating: 4.7, reviews: 156, badge: "sale", stock: 44,
    colors: ["Black", "Army Green"], sizes: SIZES_CLOTH, tint: ["#22261a", "#4a5a34"],
    desc: "A street-ready bomber with matte satin shell, ribbed trims and signature gold zip hardware. Lightly padded for all-season wear.",
    specs: { Material: "Nylon shell, recycled poly fill", Fit: "Regular", Care: "Machine wash cold", Origin: "Made in China" }, tags: ["street", "men"] },

  // ---- Women's Clothing ----
  { id: "w1", name: "Golden Hour Evening Gown", category: "womens-clothing", price: 259, oldPrice: 329, rating: 4.9, reviews: 88, badge: "best", stock: 18,
    colors: ["Champagne", "Black", "Emerald"], sizes: SIZES_CLOTH, tint: ["#6a4a10", "#c9a227"],
    desc: "A floor-sweeping satin gown with a draped cowl neck and thigh-high slit. Catches the light — and every eye in the room.",
    specs: { Material: "Satin-back crepe", Fit: "Bias cut", Care: "Dry clean only", Origin: "Made in Italy" }, tags: ["evening", "premium", "women"] },
  { id: "w2", name: "Parisian Wrap Dress", category: "womens-clothing", price: 89, oldPrice: 119, rating: 4.7, reviews: 232, badge: "sale", stock: 64,
    colors: ["Burgundy", "Black", "Floral Print"], sizes: SIZES_CLOTH, tint: ["#5a1030", "#a04060"],
    desc: "The dress that flatters every figure. Fluid viscose with a true-wrap silhouette, flutter sleeves and a midi hem.",
    specs: { Material: "100% Viscose (LENZING™ ECOVERO™)", Fit: "True wrap", Care: "Machine wash gentle", Origin: "Made in Portugal" }, tags: ["women", "casual"] },
  { id: "w3", name: "Ivory Silk Blouse", category: "womens-clothing", price: 112, oldPrice: null, rating: 4.6, reviews: 74, badge: "new", stock: 40,
    colors: ["Ivory", "Blush", "Black"], sizes: SIZES_CLOTH, tint: ["#8a8070", "#cabfa8"],
    desc: "Washable 100% mulberry silk with covered buttons and a relaxed, tuckable cut. Effortless polish, zero fuss.",
    specs: { Material: "100% Mulberry Silk 19 momme", Fit: "Relaxed", Care: "Machine wash silk cycle", Origin: "Made in China" }, tags: ["women", "office", "premium"] },
  { id: "w4", name: "High-Rise Sculpt Jeans", category: "womens-clothing", price: 79, oldPrice: 99, rating: 4.8, reviews: 341, badge: "best", stock: 150,
    colors: ["Indigo", "Washed Black", "Light Blue"], sizes: SIZES_CLOTH, tint: ["#20304a", "#4a6a9a"],
    desc: "Our best-selling denim. Sculpting high-rise fit with four-way stretch that holds its shape from morning coffee to midnight.",
    specs: { Material: "92% Cotton, 6% Poly, 2% Elastane", Fit: "High-rise skinny", Care: "Machine wash cold", Origin: "Made in Turkey" }, tags: ["women", "denim"] },
  { id: "w5", name: "Cloud Knit Cardigan", category: "womens-clothing", price: 68, oldPrice: null, rating: 4.5, reviews: 129, badge: "new", stock: 77,
    colors: ["Oat", "Dusty Rose", "Charcoal"], sizes: SIZES_CLOTH, tint: ["#7a6a5a", "#b8a890"],
    desc: "Marshmallow-soft brushed knit in an oversized, drapey cut. The cardigan you will live in from October to March.",
    specs: { Material: "Recycled poly-blend knit", Fit: "Oversized", Care: "Machine wash cold", Origin: "Made in Vietnam" }, tags: ["women", "cozy"] },

  // ---- Shoes ----
  { id: "s1", name: "Milano Leather Loafers", category: "shoes", price: 149, oldPrice: 189, rating: 4.8, reviews: 92, badge: "best", stock: 38,
    colors: ["Cognac", "Black"], sizes: SIZES_SHOE, tint: ["#4a2a10", "#8a5a2a"],
    desc: "Hand-finished calf-leather loafers with a gold-bar trim and cushioned leather insole. Old-money energy, new-school comfort.",
    specs: { Upper: "Full-grain calf leather", Sole: "Stacked leather + rubber", Care: "Polish regularly", Origin: "Made in Italy" }, tags: ["men", "formal", "premium"] },
  { id: "s2", name: "Stiletto Heel 'Aurum'", category: "shoes", price: 129, oldPrice: 169, rating: 4.6, reviews: 61, badge: "sale", stock: 26,
    colors: ["Gold", "Black", "Nude"], sizes: SIZES_SHOE, tint: ["#7a5a00", "#c9a227"],
    desc: "A 90mm stiletto in metallic-finish leather with a pointed toe and padded footbed. Your little black dress called — it wants these.",
    specs: { Upper: "Metallic leather", Heel: "90 mm stiletto", Care: "Wipe clean", Origin: "Made in Spain" }, tags: ["women", "evening"] },
  { id: "s3", name: "Chelsea Boot 'Nightfall'", category: "shoes", price: 165, oldPrice: null, rating: 4.7, reviews: 118, badge: "new", stock: 52,
    colors: ["Black", "Dark Brown"], sizes: SIZES_SHOE, tint: ["#1a1410", "#3a2e22"],
    desc: "Waxed suede Chelsea boots on a lug sole. Weatherproofed, elastic-gored, and endlessly versatile.",
    specs: { Upper: "Waxed suede", Sole: "Commando lug", Care: "Suede brush", Origin: "Made in Portugal" }, tags: ["unisex", "boots"] },
  { id: "s4", name: "Ballet Flat 'Grace'", category: "shoes", price: 85, oldPrice: 105, rating: 4.5, reviews: 143, badge: "sale", stock: 70,
    colors: ["Black", "Beige", "Red"], sizes: SIZES_SHOE, tint: ["#5a3040", "#9a6070"],
    desc: "Buttery nappa leather flats with a memory-foam footbed and a delicate gold-chain accent across the vamp.",
    specs: { Upper: "Nappa leather", Sole: "Flexible rubber", Care: "Wipe clean", Origin: "Made in Brazil" }, tags: ["women", "casual"] },

  // ---- Sneakers ----
  { id: "sn1", name: "GPD Court Classic '87", category: "sneakers", price: 99, oldPrice: 129, rating: 4.9, reviews: 412, badge: "best", stock: 200,
    colors: ["White/Gold", "Triple Black", "White/Green"], sizes: SIZES_SHOE, tint: ["#8a8a86", "#cacac2"],
    desc: "Our icon. A clean-lined leather court sneaker with gold foil branding and an ortho-lite insole. Goes with absolutely everything.",
    specs: { Upper: "Full-grain leather", Sole: "Cupsole rubber", Care: "Wipe clean", Origin: "Made in Vietnam" }, tags: ["unisex", "street", "best"] },
  { id: "sn2", name: "Velocity Runner X", category: "sneakers", price: 139, oldPrice: null, rating: 4.7, reviews: 187, badge: "new", stock: 95,
    colors: ["Black/Volt", "Grey/Orange", "All White"], sizes: SIZES_SHOE, tint: ["#16324a", "#3a6a9a"],
    desc: "Nitrogen-infused foam, engineered mesh and a carbon-look shank plate. Race-day speed, everyday comfort.",
    specs: { Upper: "Engineered mesh", Midsole: "N2 foam", Drop: "8 mm", Origin: "Made in Indonesia" }, tags: ["running", "sport", "unisex"] },
  { id: "sn3", name: "Retro High 'Goldrush'", category: "sneakers", price: 119, oldPrice: 149, rating: 4.8, reviews: 254, badge: "sale", stock: 60,
    colors: ["Black/Gold", "White/Red"], sizes: SIZES_SHOE, tint: ["#2a2008", "#7a5a00"],
    desc: "High-top heritage basketball silhouette with premium tumbled leather and metallic gold swashes. Limited drop.",
    specs: { Upper: "Tumbled leather", Sole: "Vintage cupsole", Care: "Wipe clean", Origin: "Made in Vietnam" }, tags: ["street", "limited", "unisex"] },
  { id: "sn4", name: "Slip-On Luxe Knit", category: "sneakers", price: 69, oldPrice: 89, rating: 4.4, reviews: 96, badge: "sale", stock: 110,
    colors: ["Black", "Sand", "Navy"], sizes: SIZES_SHOE, tint: ["#3a3a30", "#6a6a58"],
    desc: "Machine-washable knit slip-ons with a recycled-foam sole. Airport-security-approved and feather light.",
    specs: { Upper: "Recycled knit", Sole: "EVA foam", Care: "Machine washable", Origin: "Made in China" }, tags: ["casual", "travel", "unisex"] },

  // ---- Bags ----
  { id: "b1", name: "Empress Tote Bag", category: "bags", price: 179, oldPrice: 229, rating: 4.8, reviews: 134, badge: "best", stock: 42,
    colors: ["Tan", "Black", "Burgundy"], sizes: ONE_SIZE, tint: ["#5a3a10", "#a87900"],
    desc: "A structured full-grain leather tote with gold hardware, laptop sleeve, and a detachable inner pouch. Carries your whole life, beautifully.",
    specs: { Material: "Full-grain leather", Capacity: 'Fits 15" laptop', Hardware: "Gold-tone", Origin: "Made in India" }, tags: ["women", "work", "premium"] },
  { id: "b2", name: "Crossbody 'Petite Lune'", category: "bags", price: 95, oldPrice: null, rating: 4.6, reviews: 89, badge: "new", stock: 58,
    colors: ["Black", "Cream", "Gold"], sizes: ONE_SIZE, tint: ["#4a4038", "#8a7a68"],
    desc: "A half-moon crossbody in pebbled leather with an adjustable chain-and-leather strap. Day-to-night in one clip.",
    specs: { Material: "Pebbled leather", Strap: "Adjustable 110–130 cm", Hardware: "Gold-tone", Origin: "Made in Vietnam" }, tags: ["women", "evening"] },
  { id: "b3", name: "Voyager Weekender Duffle", category: "bags", price: 159, oldPrice: 199, rating: 4.7, reviews: 76, badge: "sale", stock: 30,
    colors: ["Olive Canvas", "Black"], sizes: ONE_SIZE, tint: ["#2a3020", "#5a6a40"],
    desc: "Waxed canvas and leather-trim duffle sized for the perfect 3-day escape. Trolley sleeve and shoe compartment included.",
    specs: { Material: "Waxed canvas + leather trim", Volume: "42 L", Pockets: "6", Origin: "Made in India" }, tags: ["travel", "unisex"] },
  { id: "b4", name: "Executive Leather Backpack", category: "bags", price: 139, oldPrice: null, rating: 4.6, reviews: 102, badge: "new", stock: 66,
    colors: ["Black", "Brown"], sizes: ONE_SIZE, tint: ["#1e1a16", "#4a4038"],
    desc: "A minimalist leather backpack with padded tech compartments, hidden anti-theft pocket and breathable back panel.",
    specs: { Material: "Vegan leather", Capacity: '16" laptop', Pockets: "8", Origin: "Made in China" }, tags: ["work", "unisex", "tech"] },

  // ---- Watches ----
  { id: "wt1", name: "Chrono Royale 42mm", category: "watches", price: 299, oldPrice: 379, rating: 4.9, reviews: 156, badge: "best", stock: 20,
    colors: ["Gold/Black", "Silver/Blue"], sizes: ONE_SIZE, tint: ["#101820", "#3a4a5a"],
    desc: "A Swiss-movement chronograph with sapphire crystal, gold-ion plated case and genuine leather strap. 5 ATM water resistant.",
    specs: { Movement: "Swiss quartz chronograph", Case: "42 mm gold-ion steel", Glass: "Sapphire crystal", "Water resistance": "5 ATM" }, tags: ["men", "premium", "luxury"] },
  { id: "wt2", name: "Minimalist Mesh 36mm", category: "watches", price: 129, oldPrice: 159, rating: 4.6, reviews: 203, badge: "sale", stock: 85,
    colors: ["Rose Gold", "Silver", "Matte Black"], sizes: ONE_SIZE, tint: ["#5a4038", "#a08078"],
    desc: "An ultra-slim 6mm case on a Milanese mesh strap. Quiet luxury for wrists that whisper, not shout.",
    specs: { Movement: "Japanese quartz", Case: "36 mm, 6 mm slim", Strap: "Milanese mesh", "Water resistance": "3 ATM" }, tags: ["unisex", "minimal"] },
  { id: "wt3", name: "Diver Pro Automatic", category: "watches", price: 349, oldPrice: null, rating: 4.8, reviews: 64, badge: "new", stock: 15,
    colors: ["Black/Steel", "Green/Steel"], sizes: ONE_SIZE, tint: ["#0e2a1e", "#2a5a44"],
    desc: "A 200m automatic diver with luminous markers, ceramic bezel and a 41-hour power reserve. Built for depth, styled for dinner.",
    specs: { Movement: "Automatic NH35", Bezel: "Ceramic unidirectional", Lume: "Super-LumiNova", "Water resistance": "20 ATM" }, tags: ["men", "sport", "luxury"] },

  // ---- Jewelry ----
  { id: "j1", name: "18k Gold Vermeil Chain", category: "jewelry", price: 119, oldPrice: 149, rating: 4.8, reviews: 178, badge: "best", stock: 48,
    colors: ["Gold"], sizes: ["45 cm", "50 cm", "55 cm"], tint: ["#6a4a00", "#c9a227"],
    desc: "A 3mm Cuban-link chain in 18k gold vermeil over 925 sterling silver. Tarnish-resistant, water-friendly, forever classic.",
    specs: { Material: "18k gold vermeil / 925 silver", Width: "3 mm", Clasp: "Lobster", Warranty: "2 years" }, tags: ["unisex", "premium"] },
  { id: "j2", name: "Solitaire Crystal Ring", category: "jewelry", price: 89, oldPrice: null, rating: 4.7, reviews: 95, badge: "new", stock: 62,
    colors: ["Gold", "Silver"], sizes: ["5", "6", "7", "8", "9"], tint: ["#5a4a20", "#b09a50"],
    desc: "A brilliant-cut 1ct lab crystal in a four-prong vermeil setting. All the sparkle, none of the guilt.",
    specs: { Stone: "1 ct lab crystal", Setting: "4-prong vermeil", Band: "925 silver core", Warranty: "2 years" }, tags: ["women", "gift"] },
  { id: "j3", name: "Pearl Drop Earrings", category: "jewelry", price: 75, oldPrice: 95, rating: 4.6, reviews: 83, badge: "sale", stock: 54,
    colors: ["Gold/Pearl"], sizes: ONE_SIZE, tint: ["#7a6a58", "#cabfa8"],
    desc: "Freshwater pearls suspended from hammered gold-vermeil hoops. Handmade, and quietly show-stopping.",
    specs: { Pearl: "Freshwater 8 mm", Metal: "Gold vermeil", Back: "Butterfly", Origin: "Handmade" }, tags: ["women", "gift", "evening"] },

  // ---- Beauty ----
  { id: "be1", name: "Velvet Matte Lipstick Set", category: "beauty", price: 45, oldPrice: 59, rating: 4.7, reviews: 267, badge: "best", stock: 140,
    colors: ["Reds", "Nudes", "Berries"], sizes: ONE_SIZE, tint: ["#6a1030", "#b03050"],
    desc: "Five weightless matte lipsticks in a gold-embossed gift case. 12-hour wear, zero dryness, 100% cruelty-free.",
    specs: { Contents: "5 × 3.5 g", Finish: "Velvet matte", Wear: "Up to 12 h", Ethics: "Vegan & cruelty-free" }, tags: ["women", "gift", "beauty"] },
  { id: "be2", name: "24k Gold Radiance Serum", category: "beauty", price: 68, oldPrice: null, rating: 4.8, reviews: 152, badge: "new", stock: 90,
    colors: ["30 ml"], sizes: ONE_SIZE, tint: ["#6a4a00", "#c9a227"],
    desc: "A luminizing facial serum with 24k gold flakes, hyaluronic acid and vitamin C. Lit-from-within glow in 14 days.",
    specs: { Size: "30 ml", Actives: "24k gold, HA, Vit-C 10%", Skin: "All types", Ethics: "Dermatologist tested" }, tags: ["beauty", "skincare", "premium"] },
  { id: "be3", name: "Oud Noir Eau de Parfum", category: "beauty", price: 95, oldPrice: 125, rating: 4.9, reviews: 118, badge: "sale", stock: 45,
    colors: ["50 ml", "100 ml"], sizes: ONE_SIZE, tint: ["#1a1210", "#4a342a"],
    desc: "Smoked oud, black amber, and Sicilian bergamot in a weighted glass flacon. Our signature scent — dark, warm, unforgettable.",
    specs: { Size: "50 / 100 ml", Family: "Woody oriental", Longevity: "10+ hours", Concentration: "Eau de Parfum 20%" }, tags: ["unisex", "gift", "premium"] },

  // ---- Sportswear ----
  { id: "sp1", name: "AeroFlex Training Tee", category: "sportswear", price: 35, oldPrice: 45, rating: 4.5, reviews: 189, badge: "sale", stock: 220,
    colors: ["Black", "White", "Forest"], sizes: SIZES_CLOTH, tint: ["#0e3a2a", "#2a7a5a"],
    desc: "Sweat-wicking micro-mesh tee with anti-odor finish and flatlock seams. Train hard, look sharp.",
    specs: { Material: "Recycled poly micro-mesh", Fit: "Athletic", Tech: "Anti-odor, quick-dry", Care: "Machine wash" }, tags: ["men", "gym", "sport"] },
  { id: "sp2", name: "Sculpt Seamless Leggings", category: "sportswear", price: 55, oldPrice: 69, rating: 4.8, reviews: 324, badge: "best", stock: 175,
    colors: ["Black", "Mocha", "Sage"], sizes: SIZES_CLOTH, tint: ["#3a2a30", "#6a5058"],
    desc: "Squat-proof seamless leggings with contour shading and a no-slip high waistband. Our #1 rated activewear.",
    specs: { Material: "Nylon-elastane seamless knit", Rise: "High", Tech: "Squat-proof, 4-way stretch", Care: "Machine wash cold" }, tags: ["women", "gym", "best"] },
  { id: "sp3", name: "Elite Running Shorts", category: "sportswear", price: 42, oldPrice: null, rating: 4.6, reviews: 87, badge: "new", stock: 130,
    colors: ["Black", "Navy", "Volt"], sizes: SIZES_CLOTH, tint: ["#16283a", "#3a5a7a"],
    desc: "Featherweight 2-in-1 running shorts with phone pocket, reflective trims and a 5-inch split hem.",
    specs: { Material: "Ripstop + liner", Inseam: '5"', Tech: "Reflective, zip pocket", Care: "Machine wash" }, tags: ["men", "running", "sport"] },
  { id: "sp4", name: "Studio Luxe Sports Bra", category: "sportswear", price: 38, oldPrice: 48, rating: 4.7, reviews: 141, badge: "sale", stock: 160,
    colors: ["Black", "Blush", "Sage"], sizes: SIZES_CLOTH, tint: ["#4a3038", "#8a6070"],
    desc: "Medium-support longline bra in buttery-soft fabric with removable pads and a strappy open back.",
    specs: { Material: "Poly-elastane luxe knit", Support: "Medium", Pads: "Removable", Care: "Machine wash cold" }, tags: ["women", "gym"] },

  // ---- Accessories ----
  { id: "a1", name: "Aviator Sunglasses 'Icon'", category: "accessories", price: 79, oldPrice: 99, rating: 4.6, reviews: 167, badge: "sale", stock: 88,
    colors: ["Gold/Green", "Black/Grey"], sizes: ONE_SIZE, tint: ["#33322e", "#6a6860"],
    desc: "Polarized aviators with gold-tone frames, UV400 lenses and spring hinges. Ships with a leather case.",
    specs: { Lens: "Polarized UV400", Frame: "Gold-tone alloy", Includes: "Leather case + cloth", Warranty: "1 year" }, tags: ["unisex", "summer"] },
  { id: "a2", name: "Reversible Leather Belt", category: "accessories", price: 49, oldPrice: null, rating: 4.5, reviews: 121, badge: "new", stock: 105,
    colors: ["Black/Brown"], sizes: ["85", "90", "95", "100", "105"], tint: ["#2a1e12", "#5a4028"],
    desc: "One belt, two looks. Full-grain leather that flips from black to brown with a rotating gold buckle.",
    specs: { Material: "Full-grain leather", Width: "3.2 cm", Buckle: "Rotating gold-tone", Origin: "Made in India" }, tags: ["men", "office"] },
  { id: "a3", name: "Cashmere Blend Scarf", category: "accessories", price: 65, oldPrice: 85, rating: 4.7, reviews: 79, badge: "sale", stock: 72,
    colors: ["Camel", "Charcoal", "Cream"], sizes: ONE_SIZE, tint: ["#6a5030", "#b09060"],
    desc: "A whisper-soft cashmere-blend scarf with hand-rolled fringe. Generously sized for wrapping, draping and dramatic exits.",
    specs: { Material: "70% Wool 30% Cashmere", Size: "190 × 65 cm", Care: "Dry clean", Origin: "Made in Nepal" }, tags: ["unisex", "winter", "gift"] },
  { id: "a4", name: "Silk Pocket Square Trio", category: "accessories", price: 39, oldPrice: null, rating: 4.4, reviews: 46, badge: "new", stock: 95,
    colors: ["Classic Set", "Bold Set"], sizes: ONE_SIZE, tint: ["#3a2440", "#7a5488"],
    desc: "Three hand-hemmed silk twill pocket squares in curated prints. The fastest upgrade a blazer can get.",
    specs: { Material: "100% Silk twill", Size: "32 × 32 cm each", Hem: "Hand-rolled", Includes: "Gift box" }, tags: ["men", "formal", "gift"] },
  { id: "a5", name: "Monogram Card Holder", category: "accessories", price: 45, oldPrice: 59, rating: 4.6, reviews: 133, badge: "sale", stock: 118,
    colors: ["Black", "Tan"], sizes: ONE_SIZE, tint: ["#1e1a16", "#4a4038"],
    desc: "Slim Saffiano-leather card holder with RFID shielding and gold-foil GPD monogram. Six cards, zero bulk.",
    specs: { Material: "Saffiano leather", Slots: "6 + center pocket", Tech: "RFID blocking", Origin: "Made in India" }, tags: ["unisex", "gift"] },
  { id: "a6", name: "Wide-Brim Fedora 'Riviera'", category: "accessories", price: 69, oldPrice: null, rating: 4.5, reviews: 58, badge: "new", stock: 40,
    colors: ["Black", "Camel"], sizes: ["S/M", "L/XL"], tint: ["#4a3a24", "#8a7050"],
    desc: "A structured wool-felt fedora with grosgrain band and gold pin. Mediterranean summers, city winters.",
    specs: { Material: "100% Wool felt", Brim: "7 cm", Band: "Grosgrain + gold pin", Origin: "Made in Ecuador" }, tags: ["unisex", "statement"] }
];

/* ------------------------------------------------------------------ */
GPD.COUPONS = [
  { code: "GPD10",     type: "percent", value: 10, min: 0,   desc: "10% off any order" },
  { code: "CLASSIC20", type: "percent", value: 20, min: 150, desc: "20% off orders over $150" },
  { code: "FREESHIP",  type: "ship",    value: 0,  min: 50,  desc: "Free shipping over $50" },
  { code: "WELCOME15", type: "percent", value: 15, min: 0,   desc: "15% off your first order" },
  { code: "GOLD50",    type: "fixed",   value: 50, min: 300, desc: "$50 off orders over $300" }
];

GPD.SHIPPING_ZONES = [
  { id: "monrovia", name: "Monrovia, Liberia",       standard: 3,  express: 8 },
  { id: "liberia",  name: "Liberia (other counties)",standard: 6,  express: 14 },
  { id: "westafrica", name: "West Africa",            standard: 15, express: 32 },
  { id: "usa",      name: "United States",           standard: 12, express: 28 },
  { id: "europe",   name: "Europe",                  standard: 14, express: 30 },
  { id: "world",    name: "Rest of World",           standard: 22, express: 45 }
];
GPD.FREE_SHIP_THRESHOLD = 100;

GPD.CURRENCIES = {
  USD: { symbol: "$",  rate: 1,      name: "US Dollar" },
  LRD: { symbol: "L$", rate: 192.5,  name: "Liberian Dollar" },
  EUR: { symbol: "€",  rate: 0.92,   name: "Euro" },
  GBP: { symbol: "£",  rate: 0.79,   name: "British Pound" },
  NGN: { symbol: "₦",  rate: 1520,   name: "Nigerian Naira" }
};

GPD.I18N = {
  en: {
    home: "Home", shop: "Shop", lookbook: "Lookbook", blog: "Blog", about: "About", contact: "Contact",
    addToCart: "Add to Cart", buyNow: "Buy Now", search: "Search products…",
    newArrivals: "New Arrivals", bestSellers: "Best Sellers", featured: "Featured",
    cart: "Cart", wishlist: "Wishlist", account: "Account", checkout: "Checkout",
    subscribe: "Subscribe", freeShipBanner: "Free shipping on orders over $100 · Use code GPD10 for 10% off"
  },
  fr: {
    home: "Accueil", shop: "Boutique", lookbook: "Lookbook", blog: "Blog", about: "À propos", contact: "Contact",
    addToCart: "Ajouter au panier", buyNow: "Acheter", search: "Rechercher des produits…",
    newArrivals: "Nouveautés", bestSellers: "Meilleures ventes", featured: "En vedette",
    cart: "Panier", wishlist: "Favoris", account: "Compte", checkout: "Paiement",
    subscribe: "S'abonner", freeShipBanner: "Livraison gratuite dès 100 $ · Code GPD10 pour -10 %"
  }
};

GPD.TESTIMONIALS = [
  { name: "Mariama K.", role: "Monrovia, Liberia", stars: 5, text: "The Golden Hour gown stopped the whole wedding. Quality is honestly better than brands twice the price — and delivery to Monrovia took just three days." },
  { name: "Daniel T.", role: "Accra, Ghana", stars: 5, text: "I own four pairs of the Court Classic '87 now. Buttery leather, perfect fit, and the gold detailing gets compliments every single day." },
  { name: "Grace W.", role: "Paynesville, Liberia", stars: 5, text: "Paid with MTN Mobile Money and the whole checkout took under a minute. The Empress Tote is my everyday bag — worth every dollar." },
  { name: "James O.", role: "London, UK", stars: 4, text: "The Chrono Royale looks like a watch five times its price. Fast international shipping and beautiful packaging. GPD is my new go-to." },
  { name: "Fatou D.", role: "Dakar, Senegal", stars: 5, text: "Ordered the lipstick set as a gift and ended up keeping it. The gold case alone feels luxury. Customer service replied in minutes." },
  { name: "Prince G.", role: "Kakata, Liberia", stars: 5, text: "From the blazer to the loafers, everything fits like it was tailored for me. GPD Classic Booty is putting Liberia on the fashion map." }
];

GPD.BLOG_POSTS = [
  { id: "bp1", title: "The Capsule Wardrobe: 12 Pieces, Infinite Looks", cat: "Style Guide", date: "2026-06-28", author: "Ama Diallo",
    tint: ["#1a1a1a", "#4a4a44"],
    excerpt: "Building a wardrobe that works harder with less. Our stylists break down the twelve foundational pieces every closet needs.",
    body: "A capsule wardrobe isn't about owning less — it's about every piece earning its place. Start with the foundations: a sharply tailored black blazer, a crisp white oxford, perfectly fitted dark denim, and one pair of shoes that works from Monday to midnight.\n\nFrom our own collection, the Signature Gold-Trim Blazer and Court Classic '87 sneakers cover 80% of real-life dress codes. Add the Ivory Silk Blouse or Classic Oxford Shirt depending on your style, and the High-Rise Sculpt Jeans as your denim anchor.\n\nThe rule of thumb: every new item should pair with at least three things you already own. Shop intentionally, buy quality, and let accessories — a gold chain, a silk scarf, the right watch — do the personality work." },
  { id: "bp2", title: "How to Style Gold: A Masterclass in Warm Metallics", cat: "Trends", date: "2026-06-14", author: "Kwame Mensah",
    tint: ["#6a4a00", "#c9a227"],
    excerpt: "Gold is having a permanent moment. Here's how to wear it without looking like a chandelier.",
    body: "Gold works when it punctuates, not when it dominates. One statement piece per outfit is the golden rule — pun fully intended.\n\nFor daytime: the Minimalist Mesh watch in rose gold with otherwise neutral tones. For evening: the Aurum stilettos demand a simple black dress and nothing else metallic. For street: the Retro High 'Goldrush' sneakers with monochrome joggers.\n\nSkin tone matters less than contrast. Deep skin glows against bright yellow gold; lighter tones often suit rose gold or vermeil. When mixing metals, keep one dominant and one accent — and always let one piece be the hero." },
  { id: "bp3", title: "Behind the Seams: Our Liberian Design Story", cat: "Brand", date: "2026-05-30", author: "GPD Editorial",
    tint: ["#0e3a2a", "#2a7a5a"],
    excerpt: "From a market stall in Monrovia to shipping worldwide — the GPD Classic Booty journey.",
    body: "GPD Classic Booty started with a simple frustration: world-class fashion rarely spoke to West Africa, and West African excellence rarely reached the world's wardrobes.\n\nOur founder began with a single rail of curated pieces in Monrovia's Waterside Market. The philosophy hasn't changed since: luxury materials, honest prices, and designs that move effortlessly between Broad Street and Bond Street.\n\nToday we ship to 40+ countries, employ a growing team across Liberia and Ghana, and reinvest in local tailoring apprenticeships. Every order carries a bit of Monrovia's energy with it — bold, warm, and impossible to ignore." },
  { id: "bp4", title: "Sneaker Care 101: Make Them Last Five Years", cat: "Care Guide", date: "2026-05-12", author: "Ama Diallo",
    tint: ["#16324a", "#3a6a9a"],
    excerpt: "Your sneakers are an investment. Protect it with these five habits from our product team.",
    body: "Rotate, protect, clean, store, resole. Five habits that turn a one-season sneaker into a five-year companion.\n\nRotate: never wear the same pair two days running — foam midsoles need 24 hours to decompress. Protect: apply a water-and-stain repellent before first wear and monthly after. Clean: a soft brush, lukewarm water and mild soap beat any miracle product.\n\nStore with cedar shoe trees to hold shape and fight moisture. And when soles wear down on premium pairs like the Court Classic '87, a local cobbler can resole them for a fraction of replacement cost." },
  { id: "bp5", title: "Fragrance Layering: Building a Signature Scent", cat: "Beauty", date: "2026-04-25", author: "Kwame Mensah",
    tint: ["#1a1210", "#4a342a"],
    excerpt: "Why smell like everyone else? Layer your way to a scent that's unmistakably yours.",
    body: "The secret of people who smell unforgettable is rarely one expensive bottle — it's layering.\n\nStart with a scented body wash or oil as your base. Add a moisturizer in a complementary family. Finish with your parfum on pulse points: wrists, neck, behind the ears — and one spray on your coat, which holds scent longer than skin.\n\nOur Oud Noir pairs beautifully over vanilla or amber bases for evening, or citrus bases for day. Spray, don't rub — rubbing crushes the top notes you paid for." },
  { id: "bp6", title: "The Watch Wardrobe: Three Watches Every Collection Needs", cat: "Style Guide", date: "2026-04-08", author: "GPD Editorial",
    tint: ["#101820", "#3a4a5a"],
    excerpt: "A dress watch, a diver, and a daily driver — the holy trinity of horology on any budget.",
    body: "Collectors argue about everything except this: three watches cover every occasion.\n\nThe dress watch — slim, leather-strapped, quiet — for suits and ceremonies. Our Minimalist Mesh 36mm plays this role at a fraction of Swiss-boutique prices. The diver — robust, luminous, water-ready — for weekends and travel; the Diver Pro Automatic runs a genuine automatic movement under sapphire-hard glass.\n\nAnd the daily driver: whatever makes you glance at your wrist and smile. For many of our customers, that's the Chrono Royale — gold enough to notice, versatile enough to forget you're wearing luxury." }
];

GPD.FAQS = [
  { q: "How long does delivery take?", a: "Monrovia: 1–2 business days. Rest of Liberia: 2–4 days. West Africa: 4–7 days. USA & Europe: 5–10 days. Express options are available at checkout for every zone." },
  { q: "Which payment methods do you accept?", a: "Visa, Mastercard, PayPal, Stripe, MTN Mobile Money, Orange Money, and Cash on Delivery within Liberia. All card payments are processed over encrypted SSL connections." },
  { q: "Can I pay with Mobile Money?", a: "Yes! Select MTN Mobile Money or Orange Money at checkout, enter your mobile number, and approve the payment prompt on your phone. Your order confirms instantly." },
  { q: "What is your return policy?", a: "30 days, no drama. Items must be unworn with tags attached. Refunds are issued to your original payment method within 5 business days of us receiving the return. Beauty products can be returned only if unopened." },
  { q: "How do I find my size?", a: "Every product page includes a detailed size guide. Between sizes? Our fit notes tell you whether to size up or down. Still unsure — message us on live chat and a stylist will help." },
  { q: "Is shipping free?", a: "Yes — on all orders over $100 worldwide. Orders below the threshold ship from just $3 within Monrovia." },
  { q: "Are your gold pieces real gold?", a: "Our jewelry uses 18k gold vermeil — a thick layer of real 18k gold over 925 sterling silver. It's hypoallergenic, tarnish-resistant, and covered by a 2-year warranty." },
  { q: "How does the loyalty program work?", a: "You earn 1 Gold Point per $1 spent. 100 points = $5 credit, automatically applied to your account. Members also get early access to flash sales and limited drops." },
  { q: "Can I track my order?", a: "Absolutely. You'll receive tracking by email and SMS the moment your order ships, and you can follow every step from the Order History section of your account." },
  { q: "Do you ship internationally?", a: "We ship to over 40 countries. Duties and taxes for international orders are calculated at checkout so there are no surprises at the door." }
];

GPD.JOBS = [
  { title: "Senior Fashion Buyer", dept: "Merchandising", loc: "Monrovia, Liberia", type: "Full-time" },
  { title: "E-commerce Growth Manager", dept: "Marketing", loc: "Remote (Africa)", type: "Full-time" },
  { title: "Customer Experience Specialist", dept: "Support", loc: "Monrovia, Liberia", type: "Full-time" },
  { title: "Warehouse & Logistics Lead", dept: "Operations", loc: "Paynesville, Liberia", type: "Full-time" },
  { title: "Junior Fashion Photographer", dept: "Creative", loc: "Monrovia, Liberia", type: "Contract" },
  { title: "Tailoring Apprentice (Paid Program)", dept: "Atelier", loc: "Monrovia, Liberia", type: "Apprenticeship" }
];

/* Seed content for the admin demo: orders & customers that exist
   before any real ones are placed. */
GPD.SEED_ORDERS = [
  { id: "GPD-100234", date: "2026-07-08", customer: "Mariama Kandeh", email: "mariama.k@example.com", total: 259, items: [{ id: "w1", qty: 1 }], status: "delivered", payment: "MTN Mobile Money" },
  { id: "GPD-100235", date: "2026-07-08", customer: "Daniel Tetteh", email: "daniel.t@example.com", total: 198, items: [{ id: "sn1", qty: 2 }], status: "delivered", payment: "Visa" },
  { id: "GPD-100236", date: "2026-07-09", customer: "Grace Weah", email: "grace.w@example.com", total: 179, items: [{ id: "b1", qty: 1 }], status: "shipped", payment: "Orange Money" },
  { id: "GPD-100237", date: "2026-07-09", customer: "James Okafor", email: "james.o@example.com", total: 428, items: [{ id: "wt1", qty: 1 }, { id: "j1", qty: 1 }], status: "shipped", payment: "PayPal" },
  { id: "GPD-100238", date: "2026-07-10", customer: "Fatou Diop", email: "fatou.d@example.com", total: 113, items: [{ id: "be1", qty: 1 }, { id: "be2", qty: 1 }], status: "processing", payment: "Stripe" },
  { id: "GPD-100239", date: "2026-07-10", customer: "Prince Gbala", email: "prince.g@example.com", total: 338, items: [{ id: "m1", qty: 1 }, { id: "s1", qty: 1 }], status: "processing", payment: "Cash on Delivery" },
  { id: "GPD-100240", date: "2026-07-11", customer: "Awa Sesay", email: "awa.s@example.com", total: 55, items: [{ id: "sp2", qty: 1 }], status: "processing", payment: "MTN Mobile Money" }
];

/* 30-day revenue series for the admin analytics (USD) */
GPD.SEED_REVENUE = [
  420, 512, 388, 645, 590, 720, 810, 465, 530, 690,
  760, 840, 605, 555, 910, 875, 660, 720, 985, 804,
  640, 758, 892, 1040, 960, 870, 1120, 995, 1180, 1240
];
