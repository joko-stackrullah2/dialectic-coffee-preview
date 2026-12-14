/**
 * Dialectic Coffee & Roastery — Simulated Payment Engine (Frontend Demo Only)
 *
 * Renders illustrative payment panels (QRIS Demo, Bank Transfer Demo,
 * E-Wallet Demo, Cash on Pickup) and drives the controlled 5-state simulation
 * workflow: pending -> processing -> paid | failed | cancelled.
 *
 * Zero real payment gateways, zero real QR codes, zero real banking details.
 */

import { STORE_CONFIG, formatIDR } from "./config.js";
import { showNotification } from "./notifications.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Render an illustrative geometric pattern clearly stamped as DEMO — NEVER a scannable payment QR.
 */
function buildMockQrisSvg() {
  return `
    <svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Ilustrasi QR demo yang tidak berlaku untuk pembayaran nyata">
      <rect width="120" height="120" fill="#FFFFFF"/>
      <rect x="8" y="8" width="28" height="28" fill="none" stroke="#11100F" stroke-width="5"/>
      <rect x="16" y="16" width="12" height="12" fill="#11100F"/>
      <rect x="84" y="8" width="28" height="28" fill="none" stroke="#11100F" stroke-width="5"/>
      <rect x="92" y="16" width="12" height="12" fill="#11100F"/>
      <rect x="8" y="84" width="28" height="28" fill="none" stroke="#11100F" stroke-width="5"/>
      <rect x="16" y="92" width="12" height="12" fill="#11100F"/>
      <rect x="46" y="12" width="8" height="8" fill="#11100F"/>
      <rect x="62" y="12" width="10" height="10" fill="#11100F"/>
      <rect x="46" y="28" width="12" height="8" fill="#11100F"/>
      <rect x="66" y="30" width="8" height="12" fill="#11100F"/>
      <rect x="14" y="48" width="10" height="10" fill="#11100F"/>
      <rect x="30" y="54" width="10" height="10" fill="#11100F"/>
      <rect x="84" y="48" width="12" height="10" fill="#11100F"/>
      <rect x="102" y="56" width="10" height="10" fill="#11100F"/>
      <rect x="48" y="86" width="10" height="10" fill="#11100F"/>
      <rect x="66" y="84" width="10" height="12" fill="#11100F"/>
      <rect x="84" y="84" width="10" height="10" fill="#11100F"/>
      <rect x="100" y="96" width="12" height="12" fill="#11100F"/>
      <rect x="52" y="102" width="24" height="8" fill="#11100F"/>
      <rect x="28" y="44" width="64" height="32" fill="#11100F" rx="2"/>
      <text x="60" y="64" text-anchor="middle" fill="#D6AB5C" font-family="sans-serif" font-size="13" font-weight="700">DEMO</text>
    </svg>
  `;
}

export function getPaymentMethodMeta(methodId) {
  return (
    STORE_CONFIG.paymentMethods.find((m) => m.id === methodId) ||
    STORE_CONFIG.paymentMethods[0]
  );
}

/**
 * Render method-specific preview instructions inside checkout before or during payment simulation.
 */
export function renderPaymentMethodDetails(containerEl, { methodId, total, selectedWallet, onWalletChange }) {
  if (!containerEl) return;
  const method = getPaymentMethodMeta(methodId);

  if (method.id === "qris_demo") {
    containerEl.innerHTML = `
      <div class="payment-preview-box">
        <span class="payment-demo-stamp">DEMO / TIDAK BERLAKU UNTUK PEMBAYARAN</span>
        <div class="qris-mock">
          <div class="qris-mock__graphic">
            ${buildMockQrisSvg()}
            <span class="qris-mock__caption">HANYA SIMULASI</span>
          </div>
          <div>
            <p class="item-heading">${escapeHtml(method.merchantName)}</p>
            <p class="meta-text tabular">Ref: ${escapeHtml(method.nmid)}</p>
            <p class="meta-text" style="margin-block-start: var(--space-2);">
              Nominal QRIS simulasi: <strong class="tabular">${formatIDR(total)}</strong>. Visual ini bukan kode QR aktif dan tidak terhubung ke payment gateway mana pun.
            </p>
          </div>
        </div>
      </div>
    `;
    const pWithStyle = containerEl.querySelector("p[style]");
    if (pWithStyle) pWithStyle.removeAttribute("style");
    return;
  }

  if (method.id === "bank_transfer_demo") {
    containerEl.innerHTML = `
      <div class="payment-preview-box">
        <span class="payment-demo-stamp">REKENING DEMO FIKTIF · JANGAN TRANSFER DANA ASLI</span>
        <div class="bank-account-card">
          <p class="meta-text">${escapeHtml(method.bankName)}</p>
          <div class="bank-account-card__num">
            <span class="tabular">${escapeHtml(method.accountNumber)}</span>
            <button class="btn btn--outline" type="button" data-copy-demo-acct>Salin Nomor Demo</button>
          </div>
          <p class="meta-text">Atas Nama: <strong>${escapeHtml(method.accountHolder)}</strong></p>
          <p class="meta-text tabular">Total transfer simulasi: <strong>${formatIDR(total)}</strong></p>
        </div>
        <p class="meta-text">
          Petunjuk: Klik "Buat Pesanan Demo &amp; Lanjut Bayar" di bawah untuk masuk ke tahap simulasi interaktif guna menguji status Menunggu Pembayaran, Memproses, Berhasil, Gagal, atau Dibatalkan.
        </p>
      </div>
    `;

    containerEl.querySelector("[data-copy-demo-acct]")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(method.accountNumber);
        showNotification({
          type: "info",
          message: `Nomor rekening demo fiktif ${method.accountNumber} berhasil disalin.`,
        });
      } catch {
        showNotification({
          type: "info",
          message: `Nomor rekening demo fiktif: ${method.accountNumber}`,
        });
      }
    });
    return;
  }

  if (method.id === "ewallet_demo") {
    const activeWallet = selectedWallet || method.providers[0];
    containerEl.innerHTML = `
      <div class="payment-preview-box">
        <span class="payment-demo-stamp">E-WALLET DEMO ILUSTRATIF · TANPA PENGALIHAN EKSTERNAL</span>
        <p class="meta-text">Pilih penyedia dompet digital ilustratif untuk demonstrasi ini:</p>
        <div class="ewallet-options" role="group" aria-label="Pilihan e-wallet demo">
          ${method.providers
            .map(
              (provider) => `
                <button
                  class="ewallet-chip"
                  type="button"
                  data-ewallet-choice="${escapeHtml(provider)}"
                  aria-pressed="${String(provider === activeWallet)}"
                >
                  ${escapeHtml(provider)}
                </button>
              `
            )
            .join("")}
        </div>
        <p class="meta-text tabular">
          Dompet dipilih: <strong>${escapeHtml(activeWallet)}</strong> · Tagihan simulasi: <strong>${formatIDR(total)}</strong>. Tidak ada pengalihan ke aplikasi pembayaran maupun permintaan data finansial asli.
        </p>
      </div>
    `;

    containerEl.querySelectorAll("[data-ewallet-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof onWalletChange === "function") {
          onWalletChange(btn.dataset.ewalletChoice);
        }
      });
    });
    return;
  }

  // Cash on Pickup
  containerEl.innerHTML = `
    <div class="payment-preview-box">
      <span class="payment-demo-stamp">AMBIL DI TOKO DEMO · BAYAR DI KASIR</span>
      <p class="meta-text">
        Bayar tunai sebesar <strong class="tabular">${formatIDR(total)}</strong> langsung di kasir lokasi Dialectic Malang yang Anda pilih. Catatan: Google Maps mencatat Rest Area Karangploso menerima pembayaran tunai; konfirmasi ketersediaan QRIS langsung ke pengelola sebelum peluncuran.
      </p>
    </div>
  `;
}

export const PAYMENT_STATUS_LABELS = {
  pending: "Menunggu Pembayaran",
  processing: "Memproses",
  paid: "Pembayaran Berhasil",
  failed: "Pembayaran Gagal",
  cancelled: "Pembayaran Dibatalkan",
};

/**
 * Mount the interactive Payment Simulation Panel after checkout validation succeeds.
 */
export function mountPaymentSimulator(
  containerEl,
  {
    methodId,
    selectedWallet,
    total,
    onEditDetails,
    onPaymentSuccess,
  }
) {
  const method = getPaymentMethodMeta(methodId);
  let state = "pending";
  let timerId = null;

  function renderStage() {
    const isCash = method.id === "cash_on_pickup";
    const statusLabel = PAYMENT_STATUS_LABELS[state] || "Menunggu Pembayaran";

    let statusTone = "warning";
    if (state === "processing") statusTone = "info";
    else if (state === "paid") statusTone = "success";
    else if (state === "failed" || state === "cancelled") statusTone = "danger";

    let statusMessage = "";
    if (state === "pending") {
      statusMessage = isCash
        ? `Siap mengonfirmasi pesanan Bayar di Tempat (${formatIDR(total)}). Pilih skenario di bawah untuk menguji alur demonstrasi.`
        : `Menunggu konfirmasi simulasi ${method.label} sebesar ${formatIDR(total)}. Gunakan tombol di bawah untuk mensimulasikan transaksi berhasil, gagal, atau dibatalkan.`;
    } else if (state === "processing") {
      statusMessage = `Memproses simulasi verifikasi ${method.label}… Ini hanyalah demonstrasi lokal di browser (tidak ada perpindahan dana asli).`;
    } else if (state === "paid") {
      statusMessage = `Simulasi pembayaran berhasil dikonfirmasi. Membuat ringkasan pesanan demo Anda…`;
    } else if (state === "failed") {
      statusMessage = `Simulasi transaksi ${method.label} gagal (status pengujian demo). Keranjang dan data checkout Anda tetap tersimpan—coba lagi di bawah atau ubah metode pembayaran.`;
    } else if (state === "cancelled") {
      statusMessage = `Simulasi pembayaran dibatalkan oleh pengguna. Keranjang dan rincian checkout Anda tetap tersimpan aman.`;
    }

    const busy = state === "processing" || state === "paid";

    let actionButtonsHtml = "";
    if (state === "pending") {
      actionButtonsHtml = `
        <button class="btn btn--primary" type="button" data-sim-action="success">
          ${isCash ? "Konfirmasi Pesanan Ambil di Toko (Demo)" : "Simulasikan Pembayaran Berhasil"}
        </button>
        <button class="btn btn--outline" type="button" data-sim-action="fail">
          Simulasikan Pembayaran Gagal
        </button>
        <button class="btn btn--outline" type="button" data-sim-action="cancel">
          Batalkan Pembayaran
        </button>
        <button class="text-link" type="button" data-sim-edit>Ubah Data Checkout</button>
      `;
    } else if (state === "processing") {
      actionButtonsHtml = `
        <button class="btn btn--primary" type="button" disabled>Memproses Simulasi…</button>
      `;
    } else if (state === "failed" || state === "cancelled") {
      actionButtonsHtml = `
        <button class="btn btn--primary" type="button" data-sim-action="retry">
          Coba Ulang Simulasi Pembayaran
        </button>
        <button class="btn btn--outline" type="button" data-sim-edit>
          Ganti Metode Pembayaran / Ubah Data
        </button>
      `;
    }

    containerEl.innerHTML = `
      <div class="payment-stage" tabindex="-1" data-payment-stage-box>
        <div class="payment-stage__header">
          <div>
            <h2 class="payment-stage__title">Simulasi Pembayaran · ${escapeHtml(method.label)}</h2>
            <p class="meta-text tabular">Total tagihan (demo): <strong>${formatIDR(total)}</strong>${
              method.id === "ewallet_demo" && selectedWallet ? ` · Dompet: ${escapeHtml(selectedWallet)}` : ""
            }</p>
          </div>
          <span class="status-tag status-tag--${statusTone}" data-payment-status-badge>${escapeHtml(statusLabel)}</span>
        </div>

        <div data-stage-method-preview></div>

        <div class="payment-stage__status-box payment-stage__status-box--${state}" role="status" aria-live="polite" data-payment-status-text>
          <strong>Status: ${escapeHtml(statusLabel)}.</strong> ${escapeHtml(statusMessage)}
        </div>

        <div class="payment-stage__actions">
          ${actionButtonsHtml}
        </div>
      </div>
    `;

    const previewTarget = containerEl.querySelector("[data-stage-method-preview]");
    renderPaymentMethodDetails(previewTarget, {
      methodId: method.id,
      total,
      selectedWallet,
      onWalletChange: null,
    });

    // Disable wallet chips while actively simulating
    if (busy) {
      previewTarget.querySelectorAll("button").forEach((b) => {
        b.disabled = true;
      });
    }

    containerEl.querySelector("[data-sim-action='success']")?.addEventListener("click", () => {
      state = "processing";
      renderStage();
      clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        state = "paid";
        renderStage();
        showNotification({
          type: "success",
          title: "Pembayaran Berhasil (Demo)",
          message: "Membuat halaman konfirmasi pesanan demo Anda…",
        });
        window.setTimeout(() => {
          onPaymentSuccess({
            methodId: method.id,
            methodLabel:
              method.id === "ewallet_demo" && selectedWallet
                ? `${method.label} (${selectedWallet})`
                : method.label,
            status: isCash ? "Bayar di Tempat (Demo Dikonfirmasi)" : "Pembayaran Berhasil (Simulasi)",
            statusCode: "paid",
            instructions: buildOrderPaymentInstruction(method, selectedWallet, total),
          });
        }, 350);
      }, 650);
    });

    containerEl.querySelector("[data-sim-action='fail']")?.addEventListener("click", () => {
      state = "processing";
      renderStage();
      clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        state = "failed";
        renderStage();
        showNotification({
          type: "error",
          title: "Pembayaran Gagal (Demo)",
          message: "Simulasi pembayaran ditolak. Anda dapat mencoba lagi atau mengganti metode pembayaran.",
        });
      }, 550);
    });

    containerEl.querySelector("[data-sim-action='cancel']")?.addEventListener("click", () => {
      clearTimeout(timerId);
      state = "cancelled";
      renderStage();
      showNotification({
        type: "warning",
        title: "Pembayaran Dibatalkan",
        message: "Simulasi pembayaran dibatalkan. Keranjang belanja Anda tetap tersimpan.",
      });
    });

    containerEl.querySelector("[data-sim-action='retry']")?.addEventListener("click", () => {
      state = "pending";
      renderStage();
    });

    containerEl.querySelector("[data-sim-edit]")?.addEventListener("click", () => {
      clearTimeout(timerId);
      onEditDetails();
    });
  }

  renderStage();
  const stageBox = containerEl.querySelector("[data-payment-stage-box]");
  if (stageBox) {
    stageBox.scrollIntoView({ behavior: "auto", block: "start" });
    stageBox.focus({ preventScroll: true });
  }
}

function buildOrderPaymentInstruction(method, selectedWallet, total) {
  if (method.id === "qris_demo") {
    return `Simulasi pembayaran QRIS sebesar ${formatIDR(total)} selesai pada mode DEMO (tidak terjadi transaksi QRIS sungguhan).`;
  }
  if (method.id === "bank_transfer_demo") {
    return `Simulasi transfer sebesar ${formatIDR(total)} tercatat pada rekening demo fiktif ${method.bankName} ${method.accountNumber}.`;
  }
  if (method.id === "ewallet_demo") {
    return `Simulasi pembayaran e-wallet ${selectedWallet || "DemoPay"} sebesar ${formatIDR(total)} selesai secara lokal di browser.`;
  }
  return `Pesanan demo Ambil di Toko dikonfirmasi. Nominal tunai simulasi yang dibayarkan di kasir: ${formatIDR(total)}.`;
}
