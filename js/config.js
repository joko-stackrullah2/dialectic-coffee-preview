/**
 * Dialectic Coffee & Roastery — Central E-Commerce Configuration
 *
 * Single source of truth for demo mode, IDR currency formatting, shipping/pickup
 * rules, tax configuration, promotional demo coupons, payment methods, and
 * browser storage keys.
 *
 * Flip DEMO_MODE to `false` when transitioning to a production storefront to
 * hide prototype indicators and coupon hint chips.
 */

export const DEMO_MODE = true;

export const STORE_CONFIG = {
  demoMode: DEMO_MODE,
  brandName: "Dialectic Coffee & Roastery",
  currency: "IDR",
  locale: "id-ID",
  taxRate: 0, // Set to 0 for demo; e.g., 0.11 for 11% PPN when required
  taxLabel: "Tax (PPN)",
  lowStockThreshold: 4,

  storageKeys: {
    cart: "dialectic_cart_v1",
    orders: "dialectic_orders_v1",
    checkoutDraft: "dialectic_checkout_draft_v1",
  },

  fulfillment: {
    pickup: {
      id: "pickup",
      label: "Store Pickup (Demo)",
      description: "Collect freshly roasted beans or prepared drinks at a verified Dialectic Malang location.",
      fee: 0,
      freeOver: null,
      estimate: "Demo estimate: Ready in 15–25 minutes after confirmation",
      locations: [
        {
          id: "karangploso",
          name: "Rest Area Karangploso (Roastery & Evening Bar)",
          address: "Rest Area, Jl. Raya Karang Juwet No. 2 Blok 2, Bonowarih, Kec. Karang Ploso, Kab. Malang 65152",
          hours: "16.30–24.00 WIB (IG bio) · Mon–Sat 15.00–23.00 WIB (Maps — confirm with owner)",
          phone: "0895-2426-0970",
        },
        {
          id: "widyagama",
          name: "Kampus Widyagama Malang (Library Bar)",
          address: "Lantai 2 Perpustakaan Kampus Widyagama Malang, Kota Malang",
          hours: "Operating during Campus Library hours (confirm public access with owner)",
          phone: "0895-2426-0970",
        },
      ],
    },
    delivery: {
      id: "delivery",
      label: "Local Delivery (Demo)",
      description: "Simulated courier delivery for Malang & Batu addresses. Not connected to a live courier API.",
      fee: 15000,
      freeOver: 150000,
      estimate: "Demo estimate: 35–60 minutes within Malang Raya",
    },
  },

  coupons: {
    DIA10: {
      code: "DIA10",
      type: "percent",
      value: 10,
      minSubtotal: 0,
      label: "10% off entire demo order",
      demoOnly: true,
    },
    COFFEE15: {
      code: "COFFEE15",
      type: "percent",
      value: 15,
      minSubtotal: 75000,
      label: "15% off demo orders from Rp 75.000",
      demoOnly: true,
    },
    WELCOME: {
      code: "WELCOME",
      type: "fixed",
      value: 10000,
      minSubtotal: 40000,
      label: "Rp 10.000 off demo orders from Rp 40.000",
      demoOnly: true,
    },
  },

  paymentMethods: [
    {
      id: "qris_demo",
      label: "QRIS Demo",
      shortLabel: "QRIS (Demo)",
      description: "Simulated static QR code display. Clearly marked not valid for real payment.",
      pickupOnly: false,
      merchantName: "DIALECTIC COFFEE DEMO · MALANG",
      nmid: "DEMO-ID00000000000000",
    },
    {
      id: "bank_transfer_demo",
      label: "Bank Transfer Demo",
      shortLabel: "Bank Transfer (Demo)",
      description: "Fictional demonstration virtual account instructions. Do not transfer real funds.",
      pickupOnly: false,
      bankName: "Bank Nusantara Demo (BND)",
      accountNumber: "0000-1234-5678-90",
      accountHolder: "PT Dialectic Demo Simulation",
    },
    {
      id: "ewallet_demo",
      label: "E-Wallet Demo",
      shortLabel: "E-Wallet (Demo)",
      description: "Illustrative digital wallet checkout flow with no redirect to real payment apps.",
      pickupOnly: false,
      providers: ["DemoPay", "KopiWallet Demo", "MalangPay Demo"],
    },
    {
      id: "cash_on_pickup",
      label: "Cash on Pickup",
      shortLabel: "Cash on Pickup",
      description: "Pay in cash directly at the counter when collecting your Store Pickup order.",
      pickupOnly: true,
    },
  ],
};

/**
 * Format an integer Rupiah value consistently as "Rp 85.000".
 * Ensures integer arithmetic and consistent non-breaking-space normalization.
 */
export function formatIDR(amount) {
  const safe = Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : 0;
  const isNeg = safe < 0;
  const formattedNumber = new Intl.NumberFormat(STORE_CONFIG.locale, {
    maximumFractionDigits: 0,
  }).format(Math.abs(safe));
  return `${isNeg ? "−" : ""}Rp ${formattedNumber}`;
}

/**
 * Resolve root-relative asset and page paths cleanly whether invoked from
 * index.html (root) or pages/*.html (nested one level).
 */
export function getSiteBasePath() {
  const path = window.location.pathname.replace(/\\/g, "/");
  return path.includes("/pages/") ? "../" : "";
}

export function resolveSitePath(relativeFromRoot) {
  const clean = String(relativeFromRoot || "").replace(/^\/+/, "");
  return `${getSiteBasePath()}${clean}`;
}
