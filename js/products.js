/**
 * Dialectic Coffee & Roastery — Centralized Product Catalog
 *
 * Single source of truth for all Shop listings, Product Detail pages,
 * Variations, Stock tracking, and Cart validation.
 *
 * Transparency note:
 * - Product names, Malang highland origins (Arjuno, Gunung Kawi, Sindoro-Sumbing),
 *   and baseline 200g / beverage IDR prices trace directly to verified Dialectic
 *   sources documented in CONTENT-SOURCES.md.
 * - Multi-size variations (100g / 500g / Large), grind matrices, sale promotions,
 *   stock quantities, and sample gear are editable DEMO fixtures so the client
 *   can test a full WooCommerce-like storefront and easily replace them later.
 */

import { STORE_CONFIG } from "./config.js";

export const PRODUCT_CATEGORIES = [
  { id: "all", label: "All Products" },
  { id: "Coffee Beans", label: "Coffee Beans" },
  { id: "Manual Brew", label: "Manual Brew" },
  { id: "Espresso-Based", label: "Espresso-Based" },
  { id: "Signature Coffee", label: "Signature Coffee" },
  { id: "Non-Coffee", label: "Non-Coffee" },
  { id: "Coffee Gear", label: "Coffee Gear" },
];

/**
 * Helper to generate full Size x Grind variations for roasted bean lots cleanly.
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
 * Helper to generate Size x Ice Option variations for café drinks.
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
  // 1. COFFEE BEANS (Verified Dialectic Roastery Lots + Editable Demo Sizes)
  // =========================================================================
  {
    id: "coffee-001",
    slug: "arabika-malang-arjuna-full-wash",
    name: "Arabika Malang Arjuna (Full Wash)",
    category: "Coffee Beans",
    subtitle: "Malang Highland · 1200 masl · Small-batch roasted in Karangploso",
    description:
      "Dialectic Roastery's flagship Mount Arjuno Arabica processed Full Wash at 1200 masl and roasted in small batches at Rest Area Karangploso. Choose your preferred bag weight and grind profile for espresso, filter pour-over, or home immersion.",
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
    dataNote: "200g baseline price (Rp 53.000) traces to Dialectic's catalog; 100g, 500g, grind matrix & stock counts are editable demo fixtures.",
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
        "500g|Filter": 2, // Low stock demo combination
        "500g|Moka Pot": 0, // Out-of-stock demo combination for variation testing
      },
    }),
  },
  {
    id: "coffee-002",
    slug: "arabika-gunung-kawi-honey-banana",
    name: "Arabika Gunung Kawi (Honey Banana)",
    category: "Coffee Beans",
    subtitle: "Post-Harvest Malang Lot · Dialectic Pasca Panen Release",
    description:
      "Post-harvest honey-processed Arabica from the slopes of Gunung Kawi handled directly by Dialectic Roastery. Offered in demo storefront packaging across three weights with custom grind options.",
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
    dataNote: "Origin & Honey Banana process verified on @dialecticroastery; prices, promotional discount & stock are editable demo fixtures.",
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
    subtitle: "East Java Mountain Robusta · Everyday Espresso & Tubruk Base",
    description:
      "Full-bodied Mount Arjuno Robusta roasted fresh in Karangploso for traditional Kopi Tubruk, milk-based Es Kopi Susu, and bold Moka Pot extractions at home.",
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
    dataNote: "200g baseline price (Rp 40.000) traces to Dialectic's catalog; 100g, 500g & stock are editable demo fixtures.",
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
    subtitle: "Central Java Highland Single Origin · Filter & Espresso",
    description:
      "Nusantara single-origin Arabica sourced from the Sindoro-Sumbing corridor in Temanggung and roasted by Dialectic for clean pour-overs and balanced milk drinks.",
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
    dataNote: "200g baseline price (Rp 55.000) traces to Dialectic's catalog; 100g, 500g & stock are editable demo fixtures.",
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
  // 2. MANUAL BREW (Verified Bar Offerings)
  // =========================================================================
  {
    id: "brew-001",
    slug: "single-origin-v60-pour-over",
    name: "Single Origin V60 Pour-Over",
    category: "Manual Brew",
    subtitle: "Hand-Poured Filter · Rotating Malang & Nusantara Lots",
    description:
      "Poured to order using Dialectic's rotating single-origin Arabica harvests (Arjuno, Panderman, Gunung Kawi, or Kintamani). Available warm or flash-chilled Japanese Iced style.",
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
    dataNote: "Regular Rp 18.000 traces to Dialectic's catalog; Large size & stock values are editable demo fixtures.",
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
    subtitle: "Traditional Indonesian Immersion · Freshly Ground House Beans",
    description:
      "Classic Nusantara Kopi Tubruk brewed unfiltered from freshly ground Dialectic house beans—celebrated across Dialectic's daily coffee culture and Trivia Dialectic series.",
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
    dataNote: "Menu item verified on @dialecticcafe; Rp 15.000 price & stock count are editable demo fixtures.",
    attributes: {},
    variations: [],
  },
  {
    id: "brew-003",
    slug: "dialectic-luwak-coffee-reserve",
    name: "Dialectic Luwak Coffee (Limited Reserve)",
    category: "Manual Brew",
    subtitle: "Small-Batch Karangploso Jar Reserve · Currently Sold Out",
    description:
      "Limited-harvest Luwak Coffee featured in Dialectic Coffee & Roastery's Karangploso bar jars. Displayed here in Out-of-Stock state to demonstrate real-time stock guards.",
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
    dataNote: "Product verified on @dialecticcafe; demo price and Out-of-Stock state illustrate catalog inventory rules.",
    attributes: {},
    variations: [],
  },

  // =========================================================================
  // 3. ESPRESSO-BASED DRINKS
  // =========================================================================
  {
    id: "esp-001",
    slug: "dialectic-cappuccino",
    name: "Dialectic Cappuccino",
    category: "Espresso-Based",
    subtitle: "House Roast Espresso · Textured Fresh Milk",
    description:
      "Rich house-roasted espresso balanced with silky steamed milk or poured over ice. Built from Dialectic's verified café espresso menu.",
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
    dataNote: "Regular Rp 20.000 traces to Dialectic's catalog; Large size & stock values are editable demo fixtures.",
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
    subtitle: "Clean Double Extraction · Hot or Chilled Over Ice",
    description:
      "Crisp espresso lengthened with hot spring water or brisk ice cubes, showcasing the clarity of Dialectic's Karangploso house roast.",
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
    dataNote: "Regular Rp 18.000 traces to Dialectic's catalog; Large size & stock values are editable demo fixtures.",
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
  // 4. SIGNATURE COFFEE
  // =========================================================================
  {
    id: "sig-001",
    slug: "es-kopi-susu-dialectic",
    name: "Es Kopi Susu Dialectic",
    category: "Signature Coffee",
    subtitle: "House Espresso · Fresh Milk · Palm Sugar",
    description:
      "Dialectic Café's everyday signature iced milk coffee—pulled from house-roasted beans and layered cleanly over chilled milk and palm sugar.",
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
    dataNote: "Regular Rp 18.000 traces to Dialectic's catalog; Large size & Ice options are editable demo fixtures.",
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
    subtitle: "Malang Bar Favourite · Espresso & Velvety Taro",
    description:
      "A standout crowd favourite from Dialectic's Google Maps reviews combining fragrant taro milk with a freshly pulled espresso shot.",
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
    dataNote: "Regular Rp 20.000 traces to Dialectic's catalog; Large size & Ice options are editable demo fixtures.",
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
    name: "Eskopi 1 Literan (House Bottle)",
    category: "Signature Coffee",
    subtitle: "1L Shareable Bottle · Freshly Bottled to Order",
    description:
      "One-liter chilled bottle of Dialectic's signature Es Kopi Susu—verified on @dialecticroastery for gatherings, study tables, and home fridges. Low-stock daily batch.",
    image: "assets/images/iced-signature.webp",
    gallery: [
      "assets/images/iced-signature.webp",
      "assets/images/beans-pouch.webp",
    ],
    basePrice: 75000,
    salePrice: 68000,
    sku: "DIA-SIG-1L",
    stock: 3, // Low stock demo simple product
    featured: true,
    availability: "low_stock",
    verifiedOrigin: true,
    dataNote: "Product verified on @dialecticroastery; demo price, sale price & 3-bottle batch stock are editable demo fixtures.",
    attributes: {},
    variations: [],
  },

  // =========================================================================
  // 5. NON-COFFEE BEVERAGES
  // =========================================================================
  {
    id: "non-001",
    slug: "matcha-green-tea-latte",
    name: "Matcha / Green Tea Latte",
    category: "Non-Coffee",
    subtitle: "Whisked Earthy Green Tea · Steamed or Chilled Milk",
    description:
      "Smooth green tea whisked cleanly into fresh milk, offered warm for cool Karangploso evenings or brisk over ice.",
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
    dataNote: "Regular Hot (Rp 16.000) & Iced (Rp 18.000) trace to Dialectic's catalog; Large size & stock are demo fixtures.",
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
  // 6. COFFEE GEAR (Editable Demo Storefront Item)
  // =========================================================================
  {
    id: "gear-001",
    slug: "dialectic-borosilicate-glass-server",
    name: "Borosilicate Pour-Over Server (500ml)",
    category: "Coffee Gear",
    subtitle: "Demo Home-Brew Companion · Clean Thermal Glass",
    description:
      "Heat-resistant 500ml glass range server suited to V60 manual brewing with Dialectic single-origin beans. Included as an editable demo merchandise fixture.",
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
    dataNote: "Demo merchandise fixture illustrating home-brew gear capability; confirm retail gear lineup with owner.",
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
    return { status: "out_of_stock", label: "Out of Stock", tone: "danger", count: 0 };
  }
  if (count <= STORE_CONFIG.lowStockThreshold) {
    return { status: "low_stock", label: `Low Stock (${count} left)`, tone: "warning", count };
  }
  return { status: "in_stock", label: "In Stock", tone: "success", count };
}

export function formatAttributesLabel(attributes) {
  if (!attributes || typeof attributes !== "object") return "";
  return Object.entries(attributes)
    .map(([key, value]) => `${key}: ${value}`)
    .join(" · ");
}
