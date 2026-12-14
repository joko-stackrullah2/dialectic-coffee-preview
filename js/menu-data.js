/**
 * Dialectic Coffee & Roastery — Katalog Data Menu Kafe
 *
 * Seluruh item di bawah mengacu langsung pada sumber terverifikasi Dialectic
 * (Google Maps, @dialecticcafe, @dialecticroastery, dan indeks GoFood).
 *
 * Untuk memperbarui menu, harga, atau ketersediaan, cukup sunting file ini—
 * halaman menu.html dirender secara dinamis tanpa perlu mengubah markup HTML.
 */

export const MENU_CATEGORIES = [
  { id: "all", label: "Semua Menu" },
  { id: "manual-brew", label: "Manual Brew" },
  { id: "espresso", label: "Espresso Based" },
  { id: "signature-coffee", label: "Signature Es Kopi" },
  { id: "non-coffee", label: "Non-Kopi & Teh" },
  { id: "beans", label: "Biji Kopi Sangrai (200g)" },
  { id: "bites", label: "Camilan" },
];

export const MENU_ITEMS = [
  // --- Manual Brew ---
  {
    id: "v60-single-origin",
    category: "manual-brew",
    name: "Single Origin Specialty Indonesia (V60)",
    description:
      "Kopi filter seduh manual dengan rotasi panen dataran tinggi Malang (Gunung Arjuno, Panderman, Gunung Kawi) dan origin pilihan Nusantara.",
    price: 18000,
    indicative: true,
    serve: "Panas",
    featured: true,
    image: "../assets/images/tubruk-manual.webp",
    imageAlt: "Server kaca manual brew V60 di samping cangkir keramik dan biji kopi sangrai",
  },
  {
    id: "japanese-ice-coffee",
    category: "manual-brew",
    name: "Japanese Ice Coffee",
    description:
      "Seduhan pour-over single origin yang diteteskan langsung ke atas es untuk aroma bersih dan karakter cerah kopi dataran tinggi.",
    price: 18000,
    indicative: true,
    serve: "Dingin",
    featured: true,
    image: "../assets/images/tubruk-manual.webp",
    imageAlt: "Seduhan kopi filter manual brew berwarna amber segar",
  },
  {
    id: "kopi-tubruk",
    category: "manual-brew",
    name: "Kopi Arabika Tubruk",
    description:
      "Seduhan rendam khas Indonesia yang lekat dengan serial Trivia Dialectic, diseduh dari biji kopi house roast yang baru digiling.",
    price: null,
    priceLabel: "Tanya barista",
    serve: "Panas",
  },
  {
    id: "kopi-kintamani",
    category: "manual-brew",
    name: "Kopi Kintamani",
    description:
      "Single origin dataran tinggi Bali yang masuk dalam daftar menu kafe Dialectic, diseduh segar sesuai pesanan.",
    price: null,
    priceLabel: "Musiman",
    serve: "Panas / Dingin",
  },
  {
    id: "luwak-coffee",
    category: "manual-brew",
    name: "Dialectic Luwak Coffee",
    description:
      "Rilisan bar edisi terbatas yang tersedia di Rest Area Karangploso dalam toples khusus Dialectic Coffee & Roastery.",
    price: null,
    priceLabel: "Tanya barista",
    serve: "Manual Brew",
  },

  // --- Espresso Based ---
  {
    id: "espresso",
    category: "espresso",
    name: "Espresso",
    description:
      "Ekstraksi pekat dari biji kopi yang disangrai mandiri oleh Dialectic Roastery.",
    price: null,
    priceLabel: "Tanya barista",
    serve: "Panas",
    image: "../assets/images/espresso-pull.webp",
    imageAlt: "Krema espresso keemasan mengalir ke dalam cangkir keramik gelap",
  },
  {
    id: "americano",
    category: "espresso",
    name: "Americano",
    description:
      "Espresso bersih yang dipadukan air panas atau disajikan segar di atas es.",
    price: 18000,
    indicative: true,
    serve: "Panas / Dingin",
  },
  {
    id: "cappuccino",
    category: "espresso",
    name: "Cappuccino",
    description:
      "Espresso seimbang berpadu susu steam dan microfoam lembut, tersedia panas maupun dingin.",
    price: 20000,
    indicative: true,
    serve: "Panas / Dingin",
    featured: true,
    image: "../assets/images/espresso-pull.webp",
    imageAlt: "Ekstraksi espresso kaya krema untuk Cappuccino Dialectic Coffee",
  },
  {
    id: "moccacino-ice",
    category: "espresso",
    name: "Moccacino",
    description:
      "Perpaduan house espresso, cokelat, dan susu dingin yang lembut.",
    price: 20000,
    indicative: true,
    serve: "Dingin",
  },
  {
    id: "kopi-hitam",
    category: "espresso",
    name: "Kopi Hitam",
    description:
      "Sajian kopi hitam jujur yang diseduh setiap hari untuk menemani obrolan malam tanpa tergesa.",
    price: null,
    priceLabel: "Tanya barista",
    serve: "Panas / Dingin",
  },

  // --- Signature Es Kopi ---
  {
    id: "es-kopi-original",
    category: "signature-coffee",
    name: "Es Kopi Susu Dialectic (Original)",
    description:
      "House espresso yang dituang di atas susu segar dingin dan gula aren murni.",
    price: 18000,
    indicative: true,
    serve: "Dingin",
    featured: true,
    image: "../assets/images/iced-signature.webp",
    imageAlt: "Es Kopi Susu dan es kopi matcha berlapis rapi dalam gelas kaca",
  },
  {
    id: "es-kopi-taro",
    category: "signature-coffee",
    name: "Es Kopi Taro (Eskopitaro)",
    description:
      "Menu favorit pelanggan Dialectic yang memadukan espresso segar dan susu taro creamy di atas es.",
    price: 20000,
    indicative: true,
    serve: "Dingin",
  },
  {
    id: "es-kopi-matcha",
    category: "signature-coffee",
    name: "Es Kopi Matcha",
    description:
      "Lapisan teh hijau matcha yang lembut dipadukan dengan satu shot house espresso segar.",
    price: 20000,
    indicative: true,
    serve: "Dingin",
  },
  {
    id: "es-kopi-hazelnut",
    category: "signature-coffee",
    name: "Es Kopi Hazelnut",
    description:
      "Espresso, susu segar, dan aroma kacang hazelnut panggang yang disajikan dingin.",
    price: 20000,
    indicative: true,
    serve: "Dingin",
  },
  {
    id: "es-kopi-caramel",
    category: "signature-coffee",
    name: "Es Kopi Caramel",
    description:
      "Es kopi susu berpadu manis lembut karamel yang seimbang.",
    price: 20000,
    indicative: true,
    serve: "Dingin",
  },
  {
    id: "es-kopi-tiramisu",
    category: "signature-coffee",
    name: "Es Kopi Tiramisu",
    description:
      "Minuman es kopi susu terinspirasi dessert dengan sentuhan rasa tiramisu yang lembut.",
    price: 20000,
    indicative: true,
    serve: "Dingin",
  },
  {
    id: "es-kopi-strawberry",
    category: "signature-coffee",
    name: "Es Kopi Strawberry",
    description:
      "Espresso dingin dan susu segar yang berlapis dengan sirup stroberi segar.",
    price: 20000,
    indicative: true,
    serve: "Dingin",
  },
  {
    id: "eskopi-1-liter",
    category: "signature-coffee",
    name: "Eskopi 1 Literan (Botol)",
    description:
      "Botol es kopi dingin 1 liter siap berbagi, tersedia lewat pemesanan langsung DM Instagram atau WhatsApp.",
    price: null,
    priceLabel: "Pesan via DM / WA",
    serve: "Botol 1 Liter",
  },

  // --- Non-Kopi & Teh ---
  {
    id: "matcha-latte",
    category: "non-coffee",
    name: "Matcha / Green Tea Latte",
    description:
      "Teh hijau gaya Jepang yang dikocok halus bersama susu segar, tersedia panas atau dingin.",
    price: 18000,
    indicative: true,
    serve: "Panas Rp 16.000* / Dingin Rp 18.000*",
  },
  {
    id: "taro-latte",
    category: "non-coffee",
    name: "Taro Latte",
    description:
      "Minuman susu taro manis yang lembut, dapat dinikmati hangat maupun dingin.",
    price: 18000,
    indicative: true,
    serve: "Panas Rp 16.000* / Dingin Rp 18.000*",
  },
  {
    id: "red-velvet",
    category: "non-coffee",
    name: "Red Velvet Dialectic",
    description:
      "Minuman susu red velvet dengan sentuhan kakao lembut, tersedia panas atau dingin.",
    price: 18000,
    indicative: true,
    serve: "Panas Rp 16.000* / Dingin Rp 18.000*",
  },
  {
    id: "chocolate-milkshake",
    category: "non-coffee",
    name: "Chocolate Milkshake",
    description:
      "Minuman cokelat dingin creamy yang menjadi salah satu sorotan menu Google Maps Dialectic.",
    price: null,
    priceLabel: "Tanya barista",
    serve: "Dingin",
  },

  // --- Biji Kopi Sangrai (Kemasan 200g) ---
  {
    id: "bean-arjuna-arabika",
    category: "beans",
    name: "Arabika Malang Arjuna (Full Wash, 1200 mdpl)",
    description:
      "Arabika andalan dataran tinggi Malang yang disangrai mandiri; tersedia biji utuh (Whole Bean) atau giling untuk seduhan rumah (pouch 200g).",
    price: 53000,
    indicative: true,
    serve: "200g · Biji Utuh / Giling",
    featured: true,
    image: "../assets/images/beans-pouch.webp",
    imageAlt: "Kemasan pouch hitam matte 200g biji kopi Dialectic Roastery di atas batu basal",
  },
  {
    id: "bean-gunung-kawi-honey",
    category: "beans",
    name: "Arabika Gunung Kawi (Honey Banana)",
    description:
      "Diproses pascapanen di dataran tinggi Malang oleh Dialectic Roastery. Cek ketersediaan batch panen terbaru melalui @dialecticroastery.",
    price: null,
    priceLabel: "Musiman · Tanya roastery",
    serve: "Biji Utuh / Giling",
  },
  {
    id: "bean-arjuna-robusta",
    category: "beans",
    name: "Robusta Arjuna Malang",
    description:
      "Robusta pegunungan Jawa Timur berkarakter mantap yang disangrai segar small-batch (200g biji utuh atau giling).",
    price: 40000,
    indicative: true,
    serve: "200g · Biji Utuh / Giling",
  },
  {
    id: "bean-sindoro-sumbing",
    category: "beans",
    name: "Arabika Sindoro-Sumbing Temanggung",
    description:
      "Arabika dataran tinggi Jawa Tengah hasil sangrai Dialectic untuk seduhan filter maupun espresso rumahan (200g biji utuh atau giling).",
    price: 55000,
    indicative: true,
    serve: "200g · Biji Utuh / Giling",
  },

  // --- Camilan ---
  {
    id: "french-fries",
    category: "bites",
    name: "Kentang Goreng (French Fries)",
    description:
      "Kentang goreng keemasan yang renyah dan hangat, pas dinikmati bersama di meja malam.",
    price: null,
    priceLabel: "Tanya barista",
    serve: "Camilan",
  },
  {
    id: "onion-rings",
    category: "bites",
    name: "Onion Rings",
    description:
      "Bawang bombai goreng berbalut tepung renyah sebagai teman ngopi santai di Dialectic.",
    price: null,
    priceLabel: "Tanya barista",
    serve: "Camilan",
  },
  {
    id: "roti-bakar",
    category: "bites",
    name: "Roti Bakar",
    description:
      "Roti panggang hangat sebagai pendamping pas untuk sesi kopi sore hingga malam.",
    price: null,
    priceLabel: "Tanya barista",
    serve: "Camilan",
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
