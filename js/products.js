/**
 * Dialectic Coffee & Roastery — Katalog Produk Terpusat
 *
 * Sumber kebenaran tunggal untuk daftar Toko Online, halaman Detail Produk,
 * Varian, pelacakan Stok, dan validasi Keranjang.
 *
 * Catatan transparansi:
 * - Nama produk, origin dataran tinggi Malang (Arjuno, Gunung Kawi, Sindoro-Sumbing),
 *   dan harga dasar 200g / minuman mengacu langsung pada sumber terverifikasi Dialectic.
 * - Varian multi-ukuran (100g / 500g / Besar), matriks gilingan, promo diskon,
 *   jumlah stok, dan alat seduh adalah data DEMO yang mudah disesuaikan.
 */

import { STORE_CONFIG } from "./config.js";

export const PRODUCT_CATEGORIES = [
  { id: "all", label: "Semua Produk" },
  { id: "Coffee Beans", label: "Biji Kopi" },
  { id: "Manual Brew", label: "Manual Brew" },
  { id: "Espresso-Based", label: "Espresso Based" },
  { id: "Signature Coffee", label: "Signature Kopi" },
  { id: "Non-Coffee", label: "Non-Kopi" },
  { id: "Coffee Gear", label: "Alat Seduh" },
];

const ATTRIBUTE_NAME_LABELS = {
  Size: "Ukuran",
  "Grind Type": "Tingkat Gilingan",
  "Ice Option": "Penyajian",
};

const ATTRIBUTE_VALUE_LABELS = {
  "Whole Bean": "Biji Utuh",
  Regular: "Reguler",
  Large: "Besar",
  Hot: "Panas",
  Iced: "Dingin (Es)",
  "Less Ice": "Sedikit Es",
};

export function getCategoryLabel(categoryId) {
  const found = PRODUCT_CATEGORIES.find((c) => c.id === categoryId);
  return found ? found.label : String(categoryId || "");
}

export function formatAttributeName(attrKey) {
  return ATTRIBUTE_NAME_LABELS[attrKey] || String(attrKey || "");
}

export function formatAttributeValue(attrVal) {
  return ATTRIBUTE_VALUE_LABELS[attrVal] || String(attrVal || "");
}

/**
 * Helper untuk membentuk kombinasi varian Ukuran x Tingkat Gilingan biji sangrai.
 */
function buildBeanVariations({ idPrefix, skuPrefix, pricesBySize, saleBySize = {}, stockMatrix }) {
  const sizes = Object.keys(pricesBySize);
  const grinds = ["Whole Bean", "Espresso", "Filter", "Moka Pot"];
  const variations = [];

  for (const size of sizes) {
    for (const grind of grinds) {
      const grindSlug = grind.toLowerCase().replace(/\s+/g, "-");
      const grindCode = grind === "Whole Bean" ? "WB" : grind === "Espresso" ? "ESP" : grind === "Filter" ? "FLT" : "MKA";
      const stockKey = `${size}|${grind}`;
      const stock =
        stockMatrix && Object.prototype.hasOwnProperty.call(stockMatrix, stockKey)
          ? stockMatrix[stockKey]
          : 12;

      variations.push({
        id: `${idPrefix}-${size}-${grindSlug}`,
        sku: `${skuPrefix}-${size.toUpperCase()}-${grindCode}`,
        attributes: {
          Size: size,
          "Grind Type": grind,
        },
        price: pricesBySize[size],
        salePrice: saleBySize[size] ?? null,
        stock,
      });
    }
  }
  return variations;
}

/**
 * Helper untuk membentuk kombinasi varian Ukuran x Penyajian minuman kafe.
 */
function buildDrinkVariations({ idPrefix, skuPrefix, sizes, iceOptions, priceFn, saleFn = () => null, stockMatrix = {} }) {
  const variations = [];
  for (const size of sizes) {
    for (const ice of iceOptions) {
      const sizeSlug = size.toLowerCase().replace(/\s+/g, "-");
      const iceSlug = ice.toLowerCase().replace(/\s+/g, "-");
      const stockKey = `${size}|${ice}`;
      const stock = Object.prototype.hasOwnProperty.call(stockMatrix, stockKey)
        ? stockMatrix[stockKey]
        : 18;

      variations.push({
        id: `${idPrefix}-${sizeSlug}-${iceSlug}`,
        sku: `${skuPrefix}-${size.slice(0, 3).toUpperCase()}-${ice.slice(0, 3).toUpperCase()}`,
        attributes: {
          Size: size,
          "Ice Option": ice,
        },
        price: priceFn(size, ice),
        salePrice: saleFn(size, ice),
        stock,
      });
    }
  }
  return variations;
}

export const PRODUCTS = [
  // =========================================================================
  // 1. BIJI KOPI (Origin Terverifikasi Dialectic Roastery + Ukuran Demo)
  // =========================================================================
  {
    id: "coffee-001",
    slug: "arabika-malang-arjuna-full-wash",
    name: "Arabika Malang Arjuna (Full Wash)",
    category: "Coffee Beans",
    subtitle: "Dataran Tinggi Malang · 1200 mdpl · Sangrai small-batch di Karangploso",
    description:
      "Biji kopi andalan Dialectic Roastery dari lereng Gunung Arjuno yang diproses Full Wash pada ketinggian 1200 mdpl dan disangrai small-batch di Rest Area Karangploso. Pilih berat kemasan serta tingkat gilingan untuk espresso, filter pour-over, atau seduhan rumahan.",
    image: "assets/images/beans-pouch.webp",
    gallery: [
      "assets/images/beans-pouch.webp",
      "assets/images/roastery-drums.webp",
      "assets/images/highland-drying.webp",
    ],
    basePrice: 32000,
    salePrice: null,
    sku: "DIA-ARJ-ARB",
    stock: 96,
    featured: true,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Harga acuan 200g (Rp 53.000) mengacu pada katalog Dialectic; kemasan 100g, 500g, matriks gilingan & jumlah stok adalah data demo yang dapat diubah.",
    attributes: {
      Size: ["100g", "200g", "500g"],
      "Grind Type": ["Whole Bean", "Espresso", "Filter", "Moka Pot"],
    },
    variations: buildBeanVariations({
      idPrefix: "coffee-001",
      skuPrefix: "DIA-ARJ-A",
      pricesBySize: { "100g": 32000, "200g": 53000, "500g": 120000 },
      stockMatrix: {
        "100g|Whole Bean": 14,
        "100g|Espresso": 10,
        "100g|Filter": 12,
        "100g|Moka Pot": 6,
        "200g|Whole Bean": 16,
        "200g|Espresso": 9,
        "200g|Filter": 11,
        "200g|Moka Pot": 5,
        "500g|Whole Bean": 7,
        "500g|Espresso": 4,
        "500g|Filter": 2, // Demo kombinasi stok menipis
        "500g|Moka Pot": 0, // Demo kombinasi stok habis untuk uji varian
      },
    }),
  },
  {
    id: "coffee-002",
    slug: "arabika-gunung-kawi-honey-banana",
    name: "Arabika Gunung Kawi (Honey Banana)",
    category: "Coffee Beans",
    subtitle: "Lot Pascapanen Malang · Rilisan Dialectic Pasca Panen",
    description:
      "Kopi Arabika proses honey dari lereng Gunung Kawi yang diolah langsung di tahap pascapanen oleh Dialectic Roastery. Tersedia dalam tiga pilihan berat kemasan demo dengan opsi gilingan sesuai alat seduh Anda.",
    image: "assets/images/highland-drying.webp",
    gallery: [
      "assets/images/highland-drying.webp",
      "assets/images/beans-pouch.webp",
      "assets/images/roastery-drums.webp",
    ],
    basePrice: 38000,
    salePrice: 34000,
    sku: "DIA-GKW-HNY",
    stock: 54,
    featured: true,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Origin & proses Honey Banana terverifikasi di @dialecticroastery; harga, potongan promo & stok adalah data simulasi demo yang dapat diubah.",
    attributes: {
      Size: ["100g", "200g", "500g"],
      "Grind Type": ["Whole Bean", "Espresso", "Filter", "Moka Pot"],
    },
    variations: buildBeanVariations({
      idPrefix: "coffee-002",
      skuPrefix: "DIA-GKW-H",
      pricesBySize: { "100g": 38000, "200g": 65000, "500g": 145000 },
      saleBySize: { "100g": 34000, "200g": 58000, "500g": 132000 },
      stockMatrix: {
        "100g|Whole Bean": 8,
        "100g|Espresso": 5,
        "100g|Filter": 7,
        "100g|Moka Pot": 3,
        "200g|Whole Bean": 10,
        "200g|Espresso": 6,
        "200g|Filter": 8,
        "200g|Moka Pot": 2,
        "500g|Whole Bean": 3,
        "500g|Espresso": 2,
        "500g|Filter": 0,
        "500g|Moka Pot": 0,
      },
    }),
  },
  {
    id: "coffee-003",
    slug: "robusta-arjuna-malang",
    name: "Robusta Arjuna Malang",
    category: "Coffee Beans",
    subtitle: "Robusta Pegunungan Jawa Timur · Basis Espresso & Kopi Tubruk",
    description:
      "Biji kopi Robusta Gunung Arjuno berkarakter tegas dan ber-body tebal, disangrai segar di Karangploso untuk Kopi Tubruk klasik, Es Kopi Susu, dan ekstraksi Moka Pot di rumah.",
    image: "assets/images/roastery-drums.webp",
    gallery: [
      "assets/images/roastery-drums.webp",
      "assets/images/beans-pouch.webp",
    ],
    basePrice: 25000,
    salePrice: null,
    sku: "DIA-ARJ-ROB",
    stock: 80,
    featured: false,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Harga acuan 200g (Rp 40.000) mengacu pada katalog Dialectic; kemasan 100g, 500g & stok adalah data demo yang dapat diubah.",
    attributes: {
      Size: ["100g", "200g", "500g"],
      "Grind Type": ["Whole Bean", "Espresso", "Filter", "Moka Pot"],
    },
    variations: buildBeanVariations({
      idPrefix: "coffee-003",
      skuPrefix: "DIA-ARJ-R",
      pricesBySize: { "100g": 25000, "200g": 40000, "500g": 92000 },
      stockMatrix: {
        "100g|Whole Bean": 10,
        "100g|Espresso": 10,
        "100g|Filter": 8,
        "100g|Moka Pot": 8,
        "200g|Whole Bean": 12,
        "200g|Espresso": 10,
        "200g|Filter": 6,
        "200g|Moka Pot": 6,
        "500g|Whole Bean": 4,
        "500g|Espresso": 3,
        "500g|Filter": 2,
        "500g|Moka Pot": 1,
      },
    }),
  },
  {
    id: "coffee-004",
    slug: "arabika-sindoro-sumbing-temanggung",
    name: "Arabika Sindoro-Sumbing Temanggung",
    category: "Coffee Beans",
    subtitle: "Single Origin Dataran Tinggi Jawa Tengah · Filter & Espresso",
    description:
      "Biji kopi Arabika single origin Nusantara dari lereng Sindoro-Sumbing, Temanggung, yang disangrai oleh Dialectic untuk hasil seduhan pour-over bersih dan minuman kopi susu yang seimbang.",
    image: "assets/images/beans-pouch.webp",
    gallery: [
      "assets/images/beans-pouch.webp",
      "assets/images/tubruk-manual.webp",
    ],
    basePrice: 34000,
    salePrice: null,
    sku: "DIA-SND-ARB",
    stock: 46,
    featured: false,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Harga acuan 200g (Rp 55.000) mengacu pada katalog Dialectic; kemasan 100g, 500g & stok adalah data demo yang dapat diubah.",
    attributes: {
      Size: ["100g", "200g", "500g"],
      "Grind Type": ["Whole Bean", "Espresso", "Filter", "Moka Pot"],
    },
    variations: buildBeanVariations({
      idPrefix: "coffee-004",
      skuPrefix: "DIA-SND-A",
      pricesBySize: { "100g": 34000, "200g": 55000, "500g": 125000 },
      stockMatrix: {
        "100g|Whole Bean": 6,
        "100g|Espresso": 4,
        "100g|Filter": 6,
        "100g|Moka Pot": 4,
        "200g|Whole Bean": 8,
        "200g|Espresso": 5,
        "200g|Filter": 7,
        "200g|Moka Pot": 2,
        "500g|Whole Bean": 2,
        "500g|Espresso": 1,
        "500g|Filter": 1,
        "500g|Moka Pot": 0,
      },
    }),
  },

  // =========================================================================
  // 2. MANUAL BREW (Sajian Bar Terverifikasi)
  // =========================================================================
  {
    id: "brew-001",
    slug: "single-origin-v60-pour-over",
    name: "Single Origin V60 Pour-Over",
    category: "Manual Brew",
    subtitle: "Seduhan Filter Manual · Rotasi Panen Malang & Nusantara",
    description:
      "Diseduh langsung sesuai pesanan menggunakan rotasi Arabika single origin Dialectic (Gunung Arjuno, Panderman, Gunung Kawi, atau Kintamani). Tersedia sajian panas maupun dingin ala Japanese Ice Coffee.",
    image: "assets/images/hero-pourover.webp",
    gallery: [
      "assets/images/hero-pourover.webp",
      "assets/images/tubruk-manual.webp",
    ],
    basePrice: 18000,
    salePrice: null,
    sku: "DIA-MB-V60",
    stock: 40,
    featured: true,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Harga Reguler Rp 18.000 mengacu pada katalog Dialectic; ukuran Besar & jumlah stok adalah data demo yang dapat diubah.",
    attributes: {
      Size: ["Regular", "Large"],
      "Ice Option": ["Hot", "Iced"],
    },
    variations: buildDrinkVariations({
      idPrefix: "brew-001",
      skuPrefix: "DIA-V60",
      sizes: ["Regular", "Large"],
      iceOptions: ["Hot", "Iced"],
      priceFn: (size) => (size === "Large" ? 24000 : 18000),
      stockMatrix: {
        "Regular|Hot": 12,
        "Regular|Iced": 12,
        "Large|Hot": 8,
        "Large|Iced": 8,
      },
    }),
  },
  {
    id: "brew-002",
    slug: "kopi-arabika-tubruk",
    name: "Kopi Arabika Tubruk",
    category: "Manual Brew",
    subtitle: "Seduhan Tradisional Nusantara · Biji House Roast Giling Segar",
    description:
      "Kopi Tubruk klasik Nusantara yang diseduh tanpa kertas saring dari biji kopi sangrai segar Dialectic—bagian tak terpisahkan dari budaya ngopi harian dan serial Trivia Dialectic.",
    image: "assets/images/tubruk-manual.webp",
    gallery: [
      "assets/images/tubruk-manual.webp",
      "assets/images/cafe-evening.webp",
    ],
    basePrice: 15000,
    salePrice: null,
    sku: "DIA-MB-TBR",
    stock: 20,
    featured: false,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Menu terverifikasi di @dialecticcafe; harga Rp 15.000 & jumlah stok adalah data demo yang dapat diubah.",
    attributes: {},
    variations: [],
  },
  {
    id: "brew-003",
    slug: "dialectic-luwak-coffee-reserve",
    name: "Dialectic Luwak Coffee (Edisi Terbatas)",
    category: "Manual Brew",
    subtitle: "Koleksi Toples Bar Karangploso · Stok Sedang Habis",
    description:
      "Kopi Luwak panen terbatas yang hadir dalam toples khusus bar Dialectic Coffee & Roastery di Karangploso. Ditampilkan dalam status Stok Habis untuk mendemonstrasikan validasi stok otomatis.",
    image: "assets/images/tubruk-manual.webp",
    gallery: [
      "assets/images/tubruk-manual.webp",
      "assets/images/beans-pouch.webp",
    ],
    basePrice: 45000,
    salePrice: null,
    sku: "DIA-MB-LWK",
    stock: 0,
    featured: false,
    availability: "out_of_stock",
    verifiedOrigin: true,
    dataNote: "Produk terverifikasi di @dialecticcafe; harga demo dan status Stok Habis digunakan untuk ilustrasi aturan inventaris katalog.",
    attributes: {},
    variations: [],
  },

  // =========================================================================
  // 3. ESPRESSO BASED
  // =========================================================================
  {
    id: "esp-001",
    slug: "dialectic-cappuccino",
    name: "Dialectic Cappuccino",
    category: "Espresso-Based",
    subtitle: "Espresso House Roast · Susu Segar Bertekstur Lembut",
    description:
      "Perpaduan kaya antara espresso hasil sangrai sendiri dengan microfoam susu hangat yang lembut atau disajikan dingin di atas es. Bagian dari menu espresso resmi kafe Dialectic.",
    image: "assets/images/espresso-pull.webp",
    gallery: [
      "assets/images/espresso-pull.webp",
      "assets/images/cafe-evening.webp",
    ],
    basePrice: 20000,
    salePrice: null,
    sku: "DIA-ESP-CAP",
    stock: 36,
    featured: true,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Harga Reguler Rp 20.000 mengacu pada katalog Dialectic; ukuran Besar & jumlah stok adalah data demo yang dapat diubah.",
    attributes: {
      Size: ["Regular", "Large"],
      "Ice Option": ["Hot", "Iced"],
    },
    variations: buildDrinkVariations({
      idPrefix: "esp-001",
      skuPrefix: "DIA-CAP",
      sizes: ["Regular", "Large"],
      iceOptions: ["Hot", "Iced"],
      priceFn: (size) => (size === "Large" ? 26000 : 20000),
      stockMatrix: {
        "Regular|Hot": 10,
        "Regular|Iced": 10,
        "Large|Hot": 8,
        "Large|Iced": 8,
      },
    }),
  },
  {
    id: "esp-002",
    slug: "house-americano",
    name: "House Americano",
    category: "Espresso-Based",
    subtitle: "Ekstraksi Ganda Bersih · Tersedia Panas atau Dingin",
    description:
      "Shot espresso segar yang dipadukan air mineral panas atau es batu jernih, menonjolkan karakter bersih dari biji kopi sangrai Karangploso.",
    image: "assets/images/espresso-pull.webp",
    gallery: [
      "assets/images/espresso-pull.webp",
      "assets/images/hero-pourover.webp",
    ],
    basePrice: 18000,
    salePrice: null,
    sku: "DIA-ESP-AMR",
    stock: 40,
    featured: false,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Harga Reguler Rp 18.000 mengacu pada katalog Dialectic; ukuran Besar & jumlah stok adalah data demo yang dapat diubah.",
    attributes: {
      Size: ["Regular", "Large"],
      "Ice Option": ["Hot", "Iced"],
    },
    variations: buildDrinkVariations({
      idPrefix: "esp-002",
      skuPrefix: "DIA-AMR",
      sizes: ["Regular", "Large"],
      iceOptions: ["Hot", "Iced"],
      priceFn: (size) => (size === "Large" ? 23000 : 18000),
      stockMatrix: {
        "Regular|Hot": 12,
        "Regular|Iced": 12,
        "Large|Hot": 8,
        "Large|Iced": 8,
      },
    }),
  },

  // =========================================================================
  // 4. SIGNATURE KOPI
  // =========================================================================
  {
    id: "sig-001",
    slug: "es-kopi-susu-dialectic",
    name: "Es Kopi Susu Dialectic",
    category: "Signature Coffee",
    subtitle: "House Espresso · Susu Segar · Gula Aren Murni",
    description:
      "Signature es kopi susu harian khas Dialectic Café—diekstrak dari biji sangrai sendiri dan berlapis rapi dengan susu segar dingin serta manis alami gula aren.",
    image: "assets/images/iced-signature.webp",
    gallery: [
      "assets/images/iced-signature.webp",
      "assets/images/espresso-pull.webp",
    ],
    basePrice: 18000,
    salePrice: null,
    sku: "DIA-SIG-ORI",
    stock: 30,
    featured: true,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Harga Reguler Rp 18.000 mengacu pada katalog Dialectic; ukuran Besar & opsi es adalah data demo yang dapat diubah.",
    attributes: {
      Size: ["Regular", "Large"],
      "Ice Option": ["Iced", "Less Ice"],
    },
    variations: buildDrinkVariations({
      idPrefix: "sig-001",
      skuPrefix: "DIA-EKS",
      sizes: ["Regular", "Large"],
      iceOptions: ["Iced", "Less Ice"],
      priceFn: (size) => (size === "Large" ? 24000 : 18000),
      stockMatrix: {
        "Regular|Iced": 10,
        "Regular|Less Ice": 8,
        "Large|Iced": 7,
        "Large|Less Ice": 5,
      },
    }),
  },
  {
    id: "sig-002",
    slug: "es-kopi-taro-eskopitaro",
    name: "Es Kopi Taro (Eskopitaro)",
    category: "Signature Coffee",
    subtitle: "Favorit Bar Malang · Espresso & Susu Taro Lembut",
    description:
      "Menu favorit pelanggan dalam ulasan Google Maps Dialectic Malang yang memadukan harum lembut susu taro dengan shot espresso segar di atas es.",
    image: "assets/images/iced-signature.webp",
    gallery: [
      "assets/images/iced-signature.webp",
      "assets/images/cafe-evening.webp",
    ],
    basePrice: 20000,
    salePrice: null,
    sku: "DIA-SIG-TRO",
    stock: 24,
    featured: false,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Harga Reguler Rp 20.000 mengacu pada katalog Dialectic; ukuran Besar & opsi es adalah data demo yang dapat diubah.",
    attributes: {
      Size: ["Regular", "Large"],
      "Ice Option": ["Iced", "Less Ice"],
    },
    variations: buildDrinkVariations({
      idPrefix: "sig-002",
      skuPrefix: "DIA-TRO",
      sizes: ["Regular", "Large"],
      iceOptions: ["Iced", "Less Ice"],
      priceFn: (size) => (size === "Large" ? 26000 : 20000),
      stockMatrix: {
        "Regular|Iced": 8,
        "Regular|Less Ice": 6,
        "Large|Iced": 6,
        "Large|Less Ice": 4,
      },
    }),
  },
  {
    id: "sig-003",
    slug: "eskopi-1-literan-bottle",
    name: "Eskopi 1 Literan (Botol)",
    category: "Signature Coffee",
    subtitle: "Botol 1L Siap Tuang · Diracik Segar Sesuai Pesanan",
    description:
      "Kemasan botol dingin 1 liter berisi Es Kopi Susu andalan Dialectic—terverifikasi di @dialecticroastery untuk menemani kumpul teman, meja belajar, hingga stok kulkas di rumah. Batch harian terbatas.",
    image: "assets/images/iced-signature.webp",
    gallery: [
      "assets/images/iced-signature.webp",
      "assets/images/beans-pouch.webp",
    ],
    basePrice: 75000,
    salePrice: 68000,
    sku: "DIA-SIG-1L",
    stock: 3, // Demo produk sederhana stok menipis
    featured: true,
    availability: "low_stock",
    verifiedOrigin: true,
    dataNote: "Produk terverifikasi di @dialecticroastery; harga demo, harga promo & stok batch 3 botol adalah data simulasi yang dapat diubah.",
    attributes: {},
    variations: [],
  },

  // =========================================================================
  // 5. NON-KOPI
  // =========================================================================
  {
    id: "non-001",
    slug: "matcha-green-tea-latte",
    name: "Matcha / Green Tea Latte",
    category: "Non-Coffee",
    subtitle: "Teh Hijau Lembut · Susu Hangat atau Dingin",
    description:
      "Teh hijau matcha beraroma earthy yang dikocok halus bersama susu segar, cocok dinikmati hangat saat malam sejuk di Karangploso atau menyegarkan dengan es.",
    image: "assets/images/iced-signature.webp",
    gallery: [
      "assets/images/iced-signature.webp",
      "assets/images/cafe-evening.webp",
    ],
    basePrice: 16000,
    salePrice: null,
    sku: "DIA-NC-MTC",
    stock: 28,
    featured: false,
    availability: "in_stock",
    verifiedOrigin: true,
    dataNote: "Harga Reguler Panas (Rp 16.000) & Dingin (Rp 18.000) mengacu pada katalog Dialectic; ukuran Besar & stok adalah data demo.",
    attributes: {
      Size: ["Regular", "Large"],
      "Ice Option": ["Hot", "Iced"],
    },
    variations: buildDrinkVariations({
      idPrefix: "non-001",
      skuPrefix: "DIA-MTC",
      sizes: ["Regular", "Large"],
      iceOptions: ["Hot", "Iced"],
      priceFn: (size, ice) => {
        const base = ice === "Hot" ? 16000 : 18000;
        return size === "Large" ? base + 5000 : base;
      },
      stockMatrix: {
        "Regular|Hot": 8,
        "Regular|Iced": 8,
        "Large|Hot": 6,
        "Large|Iced": 6,
      },
    }),
  },

  // =========================================================================
  // 6. ALAT SEDUH (Item Demo Toko Online)
  // =========================================================================
  {
    id: "gear-001",
    slug: "dialectic-borosilicate-glass-server",
    name: "Server Kaca Borosilikat Pour-Over (500ml)",
    category: "Coffee Gear",
    subtitle: "Pendamping Seduh Rumahan (Demo) · Kaca Tahan Panas",
    description:
      "Server kopi kaca borosilikat tahan panas berkapasitas 500ml yang serasi untuk seduhan manual V60 dengan biji single origin Dialectic. Disertakan sebagai contoh katalog perlengkapan seduh demo.",
    image: "assets/images/hero-pourover.webp",
    gallery: [
      "assets/images/hero-pourover.webp",
      "assets/images/tubruk-manual.webp",
    ],
    basePrice: 135000,
    salePrice: null,
    sku: "DIA-GR-SRV500",
    stock: 6,
    featured: false,
    availability: "in_stock",
    verifiedOrigin: false,
    dataNote: "Contoh produk merchandise demo untuk menampilkan fitur katalog alat seduh; konfirmasi daftar produk retail bersama pengelola.",
    attributes: {},
    variations: [],
  },
];

export function isVariableProduct(product) {
  return Boolean(product && Array.isArray(product.variations) && product.variations.length > 0);
}

export function getProductById(id) {
  return PRODUCTS.find((item) => item.id === id) || null;
}

export function getProductBySlug(slug) {
  return PRODUCTS.find((item) => item.slug === slug) || null;
}

export function getVariationById(product, variationId) {
  if (!isVariableProduct(product)) return null;
  return product.variations.find((v) => v.id === variationId) || null;
}

export function getVariationByAttributes(product, selectedAttrs) {
  if (!isVariableProduct(product)) return null;
  const attrKeys = Object.keys(product.attributes || {});
  if (!attrKeys.length) return null;

  for (const key of attrKeys) {
    if (!selectedAttrs[key]) return null;
  }

  return (
    product.variations.find((variation) =>
      attrKeys.every((key) => variation.attributes[key] === selectedAttrs[key])
    ) || null
  );
}

export function getEffectivePrice(itemOrVariation) {
  if (!itemOrVariation) return 0;
  const sale = itemOrVariation.salePrice;
  const regular = itemOrVariation.price ?? itemOrVariation.basePrice ?? 0;
  return typeof sale === "number" && sale > 0 && sale < regular ? sale : regular;
}

export function getProductPriceSummary(product) {
  if (!isVariableProduct(product)) {
    const regular = product.basePrice;
    const effective = getEffectivePrice(product);
    return {
      min: effective,
      max: effective,
      regularMin: regular,
      hasRange: false,
      onSale: effective < regular,
    };
  }

  const effectivePrices = product.variations.map((v) => getEffectivePrice(v));
  const regularPrices = product.variations.map((v) => v.price);
  const min = Math.min(...effectivePrices);
  const max = Math.max(...effectivePrices);
  const regularMin = Math.min(...regularPrices);
  const onSale = product.variations.some((v) => typeof v.salePrice === "number" && v.salePrice < v.price);

  return {
    min,
    max,
    regularMin,
    hasRange: min !== max,
    onSale,
  };
}

export function getProductTotalStock(product) {
  if (!product) return 0;
  if (isVariableProduct(product)) {
    return product.variations.reduce((sum, v) => sum + Math.max(0, Number(v.stock) || 0), 0);
  }
  return Math.max(0, Number(product.stock) || 0);
}

export function getStockMeta(stockCount) {
  const count = Math.max(0, Number(stockCount) || 0);
  if (count <= 0) {
    return { status: "out_of_stock", label: "Stok Habis", tone: "danger", count: 0 };
  }
  if (count <= STORE_CONFIG.lowStockThreshold) {
    return { status: "low_stock", label: `Stok Menipis (sisa ${count})`, tone: "warning", count };
  }
  return { status: "in_stock", label: "Tersedia", tone: "success", count };
}

export function formatAttributesLabel(attributes) {
  if (!attributes || typeof attributes !== "object") return "";
  return Object.entries(attributes)
    .map(([key, value]) => `${formatAttributeName(key)}: ${formatAttributeValue(value)}`)
    .join(" · ");
}
