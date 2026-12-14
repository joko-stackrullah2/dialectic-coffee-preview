/**
 * Dialectic Coffee & Roastery — Editable Menu Data Catalog
 *
 * All items below trace directly to verified Dialectic sources documented in
 * CONTENT-SOURCES.md (Google Maps listing, @dialecticcafe, @dialecticroastery,
 * and GoFood search index).
 *
 * To update items, prices, or availability, edit this file only—menu.html
 * renders dynamically from this catalog without touching HTML markup.
 *
 * Price convention:
 * - Numeric IDR values with `indicative: true` reflect GoFood catalog listings
 *   and are marked with `*` for owner confirmation before production launch.
 * - Items without a publicly verified price display `Confirm at bar` / `Seasonal`.
 */

export const MENU_CATEGORIES = [
  { id: "all", label: "All Offerings" },
  { id: "manual-brew", label: "Manual Brew" },
  { id: "espresso", label: "Espresso Based" },
  { id: "signature-coffee", label: "Signature Es Kopi" },
  { id: "non-coffee", label: "Non-Coffee & Tea" },
  { id: "beans", label: "Roasted Beans (200g)" },
  { id: "bites", label: "Light Bites" },
];

export const MENU_ITEMS = [
  // --- Manual Brew ---
  {
    id: "v60-single-origin",
    category: "manual-brew",
    name: "Indonesian Specialty Single Origin (V60)",
    description:
      "Hand-poured filter coffee rotating between Malang highland harvests (Arjuno, Panderman, Gunung Kawi) and selected Nusantara origins.",
    price: 18000,
    indicative: true,
    serve: "Hot",
    featured: true,
    image: "../assets/images/tubruk-manual.webp",
    imageAlt: "Hand-poured V60 manual brew server alongside ceramic coffee cup and roasted beans",
  },
  {
    id: "japanese-ice-coffee",
    category: "manual-brew",
    name: "Japanese Ice Coffee",
    description:
      "Flash-chilled single-origin pour-over brewed directly over ice for clean aromatics and bright highland clarity.",
    price: 18000,
    indicative: true,
    serve: "Ice",
    featured: true,
    image: "../assets/images/tubruk-manual.webp",
    imageAlt: "Amber manual brew filter coffee served fresh",
  },
  {
    id: "kopi-tubruk",
    category: "manual-brew",
    name: "Kopi Arabika Tubruk",
    description:
      "Traditional Indonesian immersion brew featured in Dialectic's coffee trivia culture, brewed from freshly roasted house beans.",
    price: null,
    priceLabel: "Ask barista",
    serve: "Hot",
  },
  {
    id: "kopi-kintamani",
    category: "manual-brew",
    name: "Kopi Kintamani",
    description:
      "Balinese highland single-origin coffee listed on Dialectic's café menu, poured to order.",
    price: null,
    priceLabel: "Seasonal",
    serve: "Hot / Ice",
  },
  {
    id: "luwak-coffee",
    category: "manual-brew",
    name: "Dialectic Luwak Coffee",
    description:
      "Limited bar release stocked at Rest Area Karangploso in Dialectic Coffee & Roastery jars.",
    price: null,
    priceLabel: "Ask barista",
    serve: "Manual brew",
  },

  // --- Espresso Based ---
  {
    id: "espresso",
    category: "espresso",
    name: "Espresso",
    description:
      "Concentrated extraction pulled from Dialectic's in-house roasted beans.",
    price: null,
    priceLabel: "Ask barista",
    serve: "Hot",
    image: "../assets/images/espresso-pull.webp",
    imageAlt: "Golden espresso crema pulling into a dark stoneware cup",
  },
  {
    id: "americano",
    category: "espresso",
    name: "Americano",
    description:
      "Clean espresso diluted with hot water or served brisk over ice.",
    price: 18000,
    indicative: true,
    serve: "Hot / Ice",
  },
  {
    id: "cappuccino",
    category: "espresso",
    name: "Cappuccino",
    description:
      "Balanced espresso paired with steamed milk and fine microfoam, available hot or iced.",
    price: 20000,
    indicative: true,
    serve: "Hot / Ice",
    featured: true,
    image: "../assets/images/espresso-pull.webp",
    imageAlt: "Rich espresso extraction prepared for Dialectic cappuccino",
  },
  {
    id: "moccacino-ice",
    category: "espresso",
    name: "Moccacino",
    description:
      "House espresso blended with cocoa and chilled milk.",
    price: 20000,
    indicative: true,
    serve: "Ice",
  },
  {
    id: "kopi-hitam",
    category: "espresso",
    name: "Kopi Hitam",
    description:
      "Straightforward black coffee brewed daily for unhurried evening conversation.",
    price: null,
    priceLabel: "Ask barista",
    serve: "Hot / Ice",
  },

  // --- Signature & Flavoured Es Kopi ---
  {
    id: "es-kopi-original",
    category: "signature-coffee",
    name: "Es Kopi Susu Dialectic (Original)",
    description:
      "House espresso poured over cold fresh milk and pure palm sugar.",
    price: 18000,
    indicative: true,
    serve: "Ice",
    featured: true,
    image: "../assets/images/iced-signature.webp",
    imageAlt: "Chilled layered Es Kopi Susu and iced matcha espresso in ribbed glasses",
  },
  {
    id: "es-kopi-taro",
    category: "signature-coffee",
    name: "Es Kopi Taro (Eskopitaro)",
    description:
      "Dialectic café favourite combining espresso with creamy taro over ice.",
    price: 20000,
    indicative: true,
    serve: "Ice",
  },
  {
    id: "es-kopi-matcha",
    category: "signature-coffee",
    name: "Es Kopi Matcha",
    description:
      "Layered earthy matcha green tea topped with a fresh shot of house espresso.",
    price: 20000,
    indicative: true,
    serve: "Ice",
  },
  {
    id: "es-kopi-hazelnut",
    category: "signature-coffee",
    name: "Es Kopi Hazelnut",
    description:
      "Espresso, fresh milk, and roasted hazelnut notes served over ice.",
    price: 20000,
    indicative: true,
    serve: "Ice",
  },
  {
    id: "es-kopi-caramel",
    category: "signature-coffee",
    name: "Es Kopi Caramel",
    description:
      "Iced milk coffee rounded with smooth caramel sweetness.",
    price: 20000,
    indicative: true,
    serve: "Ice",
  },
  {
    id: "es-kopi-tiramisu",
    category: "signature-coffee",
    name: "Es Kopi Tiramisu",
    description:
      "Dessert-inspired iced espresso milk drink with tiramisu character.",
    price: 20000,
    indicative: true,
    serve: "Ice",
  },
  {
    id: "es-kopi-strawberry",
    category: "signature-coffee",
    name: "Es Kopi Strawberry",
    description:
      "Chilled espresso and fresh milk layered with bright strawberry syrup.",
    price: 20000,
    indicative: true,
    serve: "Ice",
  },
  {
    id: "eskopi-1-liter",
    category: "signature-coffee",
    name: "Eskopi 1 Literan (Bottle)",
    description:
      "Shareable one-liter cold coffee bottle available via direct Instagram DM or WhatsApp order.",
    price: null,
    priceLabel: "Order via DM / WA",
    serve: "1 Liter Bottle",
  },

  // --- Non-Coffee & Tea ---
  {
    id: "matcha-latte",
    category: "non-coffee",
    name: "Matcha / Green Tea Latte",
    description:
      "Japanese-style green tea whisked with fresh milk, served hot or iced.",
    price: 18000,
    indicative: true,
    serve: "Hot Rp 16.000* / Ice Rp 18.000*",
  },
  {
    id: "taro-latte",
    category: "non-coffee",
    name: "Taro Latte",
    description:
      "Velvety sweet taro milk beverage, served warm or chilled.",
    price: 18000,
    indicative: true,
    serve: "Hot Rp 16.000* / Ice Rp 18.000*",
  },
  {
    id: "red-velvet",
    category: "non-coffee",
    name: "Red Velvet Dialectic",
    description:
      "Rich cocoa-tinted red velvet milk drink available hot or iced.",
    price: 18000,
    indicative: true,
    serve: "Hot Rp 16.000* / Ice Rp 18.000*",
  },
  {
    id: "chocolate-milkshake",
    category: "non-coffee",
    name: "Chocolate Milkshake",
    description:
      "Cold blended chocolate beverage featured on Dialectic's Google Maps menu highlights.",
    price: null,
    priceLabel: "Ask barista",
    serve: "Ice",
  },

  // --- Roasted Beans (200g Packaged) ---
  {
    id: "bean-arjuna-arabika",
    category: "beans",
    name: "Arabika Malang Arjuna (Full Wash, 1200 masl)",
    description:
      "Signature Malang highland Arabica roasted in-house; available as whole bean or custom ground for home brewing (200g pouch).",
    price: 53000,
    indicative: true,
    serve: "200g · Whole / Ground",
    featured: true,
    image: "../assets/images/beans-pouch.webp",
    imageAlt: "Minimalist matte-black 200g coffee pouches on dark basalt stone",
  },
  {
    id: "bean-gunung-kawi-honey",
    category: "beans",
    name: "Arabika Gunung Kawi (Honey Banana)",
    description:
      "Post-harvest processed in the Malang highlands by Dialectic Roastery. Check current harvest batch via @dialecticroastery.",
    price: null,
    priceLabel: "Seasonal · Ask roastery",
    serve: "Whole / Ground",
  },
  {
    id: "bean-arjuna-robusta",
    category: "beans",
    name: "Robusta Arjuna Malang",
    description:
      "Bold East Java mountain Robusta roasted fresh in small batches (200g whole bean or ground).",
    price: 40000,
    indicative: true,
    serve: "200g · Whole / Ground",
  },
  {
    id: "bean-sindoro-sumbing",
    category: "beans",
    name: "Arabika Sindoro-Sumbing Temanggung",
    description:
      "Central Java highland Arabica roasted for filter and espresso home brewers (200g whole bean or ground).",
    price: 55000,
    indicative: true,
    serve: "200g · Whole / Ground",
  },

  // --- Light Bites ---
  {
    id: "french-fries",
    category: "bites",
    name: "French Fries (Kentang Goreng)",
    description:
      "Crisp golden potato fries served warm for sharing across evening tables.",
    price: null,
    priceLabel: "Ask barista",
    serve: "Snack",
  },
  {
    id: "onion-rings",
    category: "bites",
    name: "Onion Rings",
    description:
      "Crispy battered onion rings listed among Dialectic's café companion snacks.",
    price: null,
    priceLabel: "Ask barista",
    serve: "Snack",
  },
  {
    id: "roti-bakar",
    category: "bites",
    name: "Roti Bakar (Grilled Toast)",
    description:
      "Warm toasted bread prepared as a companion to evening coffee sessions.",
    price: null,
    priceLabel: "Ask barista",
    serve: "Snack",
  },
];

export function formatIDR(amount, indicative = false) {
  if (typeof amount !== "number") return "";
  const formatted = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
  return indicative ? `${formatted}*` : formatted;
}
