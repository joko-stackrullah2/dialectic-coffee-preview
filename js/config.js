/**
 * Dialectic Coffee & Roastery — Konfigurasi Utama E-Commerce
 *
 * Sumber kebenaran tunggal untuk mode demo, format mata uang Rupiah (IDR),
 * aturan pengambilan/pengiriman, pajak, kupon promo demo, metode pembayaran,
 * dan kunci penyimpanan browser.
 *
 * Ubah DEMO_MODE menjadi `false` saat transisi ke toko produksi untuk
 * menyembunyikan banner prototipe dan petunjuk kupon demo.
 */

export const DEMO_MODE = true;

export const STORE_CONFIG = {
  demoMode: DEMO_MODE,
  brandName: "Dialectic Coffee & Roastery",
  currency: "IDR",
  locale: "id-ID",
  taxRate: 0, // Diatur 0 untuk demo; mis. 0.11 untuk PPN 11% bila diperlukan
  taxLabel: "Pajak (PPN)",
  lowStockThreshold: 4,

  storageKeys: {
    cart: "dialectic_cart_v1",
    orders: "dialectic_orders_v1",
    checkoutDraft: "dialectic_checkout_draft_v1",
  },

  fulfillment: {
    pickup: {
      id: "pickup",
      label: "Ambil di Toko (Demo)",
      description: "Ambil biji kopi sangrai segar atau minuman seduhan langsung di lokasi resmi Dialectic Malang.",
      fee: 0,
      freeOver: null,
      estimate: "Estimasi demo: Siap dalam 15–25 menit setelah konfirmasi",
      locations: [
        {
          id: "karangploso",
          name: "Rest Area Karangploso (Roastery & Bar Malam)",
          address: "Rest Area, Jl. Raya Karang Juwet No. 2 Blok 2, Bonowarih, Kec. Karang Ploso, Kab. Malang 65152",
          hours: "16.30–24.00 WIB (bio IG) · Senin–Sabtu 15.00–23.00 WIB (Maps — konfirmasi ke pengelola)",
          phone: "0895-2426-0970",
        },
        {
          id: "widyagama",
          name: "Kampus Widyagama Malang (Bar Perpustakaan)",
          address: "Lantai 2 Perpustakaan Kampus Widyagama Malang, Kota Malang",
          hours: "Beroperasi mengikuti jam buka Perpustakaan Kampus (konfirmasi akses umum ke pengelola)",
          phone: "0895-2426-0970",
        },
      ],
    },
    delivery: {
      id: "delivery",
      label: "Pengiriman Lokal (Demo)",
      description: "Simulasi pengantaran kurir untuk wilayah Malang & Batu. Tidak terhubung ke layanan kurir aktif.",
      fee: 15000,
      freeOver: 150000,
      estimate: "Estimasi demo: 35–60 menit untuk wilayah Malang Raya",
    },
  },

  coupons: {
    DIA10: {
      code: "DIA10",
      type: "percent",
      value: 10,
      minSubtotal: 0,
      label: "Diskon 10% untuk seluruh pesanan demo",
      demoOnly: true,
    },
    COFFEE15: {
      code: "COFFEE15",
      type: "percent",
      value: 15,
      minSubtotal: 75000,
      label: "Diskon 15% untuk pesanan demo min. Rp 75.000",
      demoOnly: true,
    },
    WELCOME: {
      code: "WELCOME",
      type: "fixed",
      value: 10000,
      minSubtotal: 40000,
      label: "Potongan Rp 10.000 untuk pesanan demo min. Rp 40.000",
      demoOnly: true,
    },
  },

  paymentMethods: [
    {
      id: "qris_demo",
      label: "QRIS Demo",
      shortLabel: "QRIS (Demo)",
      description: "Tampilan kode QR statis simulasi. Ditandai jelas tidak berlaku untuk pembayaran nyata.",
      pickupOnly: false,
      merchantName: "DIALECTIC COFFEE DEMO · MALANG",
      nmid: "DEMO-ID00000000000000",
    },
    {
      id: "bank_transfer_demo",
      label: "Transfer Bank Demo",
      shortLabel: "Transfer Bank (Demo)",
      description: "Instruksi rekening virtual fiktif untuk demonstrasi. Jangan mentransfer dana sungguhan.",
      pickupOnly: false,
      bankName: "Bank Nusantara Demo (BND)",
      accountNumber: "0000-1234-5678-90",
      accountHolder: "PT Dialectic Simulasi Demo",
    },
    {
      id: "ewallet_demo",
      label: "E-Wallet Demo",
      shortLabel: "E-Wallet (Demo)",
      description: "Alur checkout dompet digital ilustratif tanpa pengalihan ke aplikasi pembayaran asli.",
      pickupOnly: false,
      providers: ["DemoPay", "KopiWallet Demo", "MalangPay Demo"],
    },
    {
      id: "cash_on_pickup",
      label: "Bayar di Tempat (Ambil di Toko)",
      shortLabel: "Bayar di Tempat",
      description: "Bayar tunai langsung di kasir saat mengambil pesanan Ambil di Toko Anda.",
      pickupOnly: true,
    },
  ],
};

/**
 * Memformat angka bulat Rupiah secara konsisten sebagai "Rp 85.000".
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
 * Menyelesaikan path aset dan halaman relatif root baik saat dipanggil dari
 * index.html (root) maupun pages/*.html (satu level lebih dalam).
 */
export function getSiteBasePath() {
  const path = window.location.pathname.replace(/\\/g, "/");
  return path.includes("/pages/") ? "../" : "";
}

export function resolveSitePath(relativeFromRoot) {
  const clean = String(relativeFromRoot || "").replace(/^\/+/, "");
  return `${getSiteBasePath()}${clean}`;
}
