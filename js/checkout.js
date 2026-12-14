/**
 * Dialectic Coffee & Roastery — Checkout Controller
 *
 * Implements WooCommerce-like checkout ergonomics:
 * - Customer info, billing address, Store Pickup vs Local Delivery switching
 * - Accessible validation (blur/input/submit, aria-invalid, aria-describedby, focus routing)
 * - Draft persistence in sessionStorage so customer input is never wiped on errors
 * - Live synchronized Order Summary + Coupon support
 * - Handoff to simulated payment workflow -> Demo Order creation -> Confirmation page
 */

import { STORE_CONFIG, formatIDR, resolveSitePath } from "./config.js";
import {
  CART_UPDATED_EVENT,
  getCart,
  calculateCartTotals,
  applyCoupon,
  removeCoupon,
  clearCart,
} from "./cart.js";
import { formatAttributesLabel } from "./products.js";
import { createDemoOrder } from "./orders.js";
import { renderPaymentMethodDetails, mountPaymentSimulator } from "./payment.js";
import { showNotification } from "./notifications.js";

const DRAFT_KEY = STORE_CONFIG.storageKeys.checkoutDraft;

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadDraft() {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveDraft(draft) {
  try {
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage errors
  }
}

function clearDraft() {
  try {
    window.sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage errors
  }
}

function initCheckoutPage() {
  const rootEl = document.querySelector("[data-checkout-root]");
  if (!rootEl) return;

  const draft = loadDraft();
  let fulfillmentMethod = draft.fulfillmentMethod === "delivery" ? "delivery" : "pickup";
  let pickupLocationId = draft.pickupLocationId || STORE_CONFIG.fulfillment.pickup.locations[0].id;
  let sameAsBilling = draft.sameAsBilling !== false;
  let paymentMethodId = draft.paymentMethodId || "qris_demo";
  let selectedWallet = draft.selectedWallet || STORE_CONFIG.paymentMethods.find((m) => m.id === "ewallet_demo")?.providers[0] || "DemoPay";
  let inPaymentStage = false;

  // Enforce pickup-only payment rule if restored draft had invalid combo
  if (fulfillmentMethod === "delivery" && paymentMethodId === "cash_on_pickup") {
    paymentMethodId = "qris_demo";
  }

  function renderEmptyGuard() {
    rootEl.innerHTML = `
      <div class="cart-empty" style="padding-block: var(--space-16); border-block: 1px solid var(--color-border); display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-5);">
        <h2 class="section-heading">Keranjang belanja Anda kosong.</h2>
        <p class="prose">Tambahkan biji kopi sangrai, manual brew, atau signature es kopi ke keranjang sebelum melanjutkan ke checkout.</p>
        <a class="btn btn--primary" href="shop.html">Kembali ke Toko Online</a>
      </div>
    `;
    const box = rootEl.querySelector(".cart-empty");
    if (box) box.removeAttribute("style");
  }

  const cart = getCart();
  if (cart.items.length === 0) {
    renderEmptyGuard();
    return;
  }

  function buildCheckoutMarkup() {
    const pickupCfg = STORE_CONFIG.fulfillment.pickup;
    const deliveryCfg = STORE_CONFIG.fulfillment.delivery;

    rootEl.innerHTML = `
      <div class="checkout-layout">
        <div>
          <form class="checkout-form" data-checkout-form novalidate aria-labelledby="checkout-page-title">
            <div class="checkout-error-summary" data-checkout-error-summary role="alert" tabindex="-1" hidden></div>

            <!-- A. Informasi Pemesan -->
            <fieldset class="checkout-section">
              <legend class="checkout-section__legend">1. Informasi Pemesan</legend>
              <div class="form-grid">
                <div class="form-field form-field--full">
                  <label class="form-label" for="co-full-name">Nama Lengkap <span class="form-required" aria-hidden="true">*</span></label>
                  <input
                    id="co-full-name"
                    class="form-input"
                    type="text"
                    name="fullName"
                    autocomplete="name"
                    required
                    minlength="2"
                    value="${escapeHtml(draft.fullName || "")}"
                    aria-invalid="false"
                    data-error="err-full-name"
                    enterkeyhint="next"
                  >
                  <span id="err-full-name" class="form-error" hidden>Masukkan nama lengkap Anda (minimal 2 karakter).</span>
                </div>

                <div class="form-field">
                  <label class="form-label" for="co-email">Alamat Email <span class="form-required" aria-hidden="true">*</span></label>
                  <input
                    id="co-email"
                    class="form-input"
                    type="email"
                    name="email"
                    autocomplete="email"
                    autocorrect="off"
                    autocapitalize="none"
                    spellcheck="false"
                    required
                    value="${escapeHtml(draft.email || "")}"
                    aria-invalid="false"
                    data-error="err-email"
                    enterkeyhint="next"
                  >
                  <span id="err-email" class="form-error" hidden>Masukkan alamat email yang valid (mis. nama@contoh.com).</span>
                </div>

                <div class="form-field">
                  <label class="form-label" for="co-phone">Nomor Telepon / WhatsApp <span class="form-required" aria-hidden="true">*</span></label>
                  <input
                    id="co-phone"
                    class="form-input"
                    type="tel"
                    name="phone"
                    autocomplete="tel"
                    inputmode="tel"
                    required
                    placeholder="08xx-xxxx-xxxx"
                    value="${escapeHtml(draft.phone || "")}"
                    aria-invalid="false"
                    data-error="err-phone"
                    enterkeyhint="next"
                  >
                  <span id="err-phone" class="form-error" hidden>Masukkan nomor telepon yang valid (9 hingga 15 digit).</span>
                </div>
              </div>
            </fieldset>

            <!-- B. Metode Pengambilan / Pengiriman -->
            <fieldset class="checkout-section">
              <legend class="checkout-section__legend">2. Metode Pengambilan / Pengiriman (Demo)</legend>
              <div class="choice-grid">
                <label class="choice-card">
                  <input type="radio" name="fulfillmentMethod" value="pickup" ${fulfillmentMethod === "pickup" ? "checked" : ""}>
                  <span class="choice-card__body">
                    <span class="choice-card__top">
                      <span class="choice-card__title">${escapeHtml(pickupCfg.label)}</span>
                      <span class="choice-card__price tabular">${formatIDR(pickupCfg.fee)}</span>
                    </span>
                    <span class="choice-card__desc">${escapeHtml(pickupCfg.description)}</span>
                  </span>
                </label>

                <label class="choice-card">
                  <input type="radio" name="fulfillmentMethod" value="delivery" ${fulfillmentMethod === "delivery" ? "checked" : ""}>
                  <span class="choice-card__body">
                    <span class="choice-card__top">
                      <span class="choice-card__title">${escapeHtml(deliveryCfg.label)}</span>
                      <span class="choice-card__price tabular" data-delivery-fee-label>${formatIDR(deliveryCfg.fee)}</span>
                    </span>
                    <span class="choice-card__desc">${escapeHtml(deliveryCfg.description)}</span>
                  </span>
                </label>
              </div>

              <!-- Pickup Location Subpanel -->
              <div class="fulfillment-subpanel" data-pickup-panel ${fulfillmentMethod === "pickup" ? "" : "hidden"}>
                <p class="item-heading">Pilih lokasi pengambilan resmi Dialectic <span class="form-required" aria-hidden="true">*</span></p>
                <div class="choice-stack">
                  ${pickupCfg.locations
                    .map(
                      (loc) => `
                        <label class="choice-card">
                          <input type="radio" name="pickupLocation" value="${escapeHtml(loc.id)}" ${pickupLocationId === loc.id ? "checked" : ""}>
                          <span class="choice-card__body">
                            <span class="choice-card__title">${escapeHtml(loc.name)}</span>
                            <span class="choice-card__desc">${escapeHtml(loc.address)}</span>
                            <span class="choice-card__desc tabular">${escapeHtml(loc.hours)}</span>
                          </span>
                        </label>
                      `
                    )
                    .join("")}
                </div>
                <p class="form-hint">${escapeHtml(pickupCfg.estimate)} · Hanya alur demo—konfirmasi ketersediaan pengambilan langsung ke Dialectic.</p>
              </div>

              <!-- Delivery Notice Subpanel -->
              <div class="fulfillment-subpanel" data-delivery-panel ${fulfillmentMethod === "delivery" ? "" : "hidden"}>
                <p class="item-heading">Simulasi Pengiriman Lokal</p>
                <p class="form-hint">${escapeHtml(deliveryCfg.estimate)} · Tarif kurir demo flat ${formatIDR(deliveryCfg.fee)} (gratis ongkir demo mulai belanja ${formatIDR(deliveryCfg.freeOver)}).</p>
                <label class="checkbox-row">
                  <input type="checkbox" name="sameAsBilling" data-same-as-billing ${sameAsBilling ? "checked" : ""}>
                  <span>Kirim ke alamat yang sama dengan alamat penagihan di bawah</span>
                </label>

                <div class="form-grid" data-separate-delivery-fields ${sameAsBilling ? "hidden" : ""}>
                  <div class="form-field form-field--full">
                    <label class="form-label" for="co-del-address">Alamat Lengkap Pengiriman <span class="form-required" aria-hidden="true">*</span></label>
                    <textarea
                      id="co-del-address"
                      class="form-textarea"
                      name="deliveryAddress"
                      autocomplete="shipping street-address"
                      aria-invalid="false"
                      data-error="err-del-address"
                    >${escapeHtml(draft.deliveryAddress || "")}</textarea>
                    <span id="err-del-address" class="form-error" hidden>Masukkan alamat lengkap pengiriman.</span>
                  </div>
                  <div class="form-field">
                    <label class="form-label" for="co-del-city">Kota / Kabupaten Pengiriman <span class="form-required" aria-hidden="true">*</span></label>
                    <input
                      id="co-del-city"
                      class="form-input"
                      type="text"
                      name="deliveryCity"
                      autocomplete="shipping address-level2"
                      value="${escapeHtml(draft.deliveryCity || "Malang")}"
                      aria-invalid="false"
                      data-error="err-del-city"
                    >
                    <span id="err-del-city" class="form-error" hidden>Masukkan kota atau kabupaten tujuan pengiriman.</span>
                  </div>
                  <div class="form-field">
                    <label class="form-label" for="co-del-postal">Kode Pos Pengiriman <span class="form-required" aria-hidden="true">*</span></label>
                    <input
                      id="co-del-postal"
                      class="form-input"
                      type="text"
                      name="deliveryPostalCode"
                      inputmode="numeric"
                      autocomplete="shipping postal-code"
                      value="${escapeHtml(draft.deliveryPostalCode || "")}"
                      aria-invalid="false"
                      data-error="err-del-postal"
                    >
                    <span id="err-del-postal" class="form-error" hidden>Masukkan kode pos 5 digit yang valid.</span>
                  </div>
                </div>
              </div>
            </fieldset>

            <!-- C. Alamat Penagihan -->
            <fieldset class="checkout-section">
              <legend class="checkout-section__legend">3. Alamat Penagihan</legend>
              <div class="form-grid">
                <div class="form-field form-field--full">
                  <label class="form-label" for="co-address">Alamat Lengkap <span class="form-required" aria-hidden="true">*</span></label>
                  <textarea
                    id="co-address"
                    class="form-textarea"
                    name="address"
                    autocomplete="billing street-address"
                    required
                    placeholder="Nama jalan, nomor rumah / gedung, RT/RW atau patokan"
                    aria-invalid="false"
                    data-error="err-address"
                  >${escapeHtml(draft.address || "")}</textarea>
                  <span id="err-address" class="form-error" hidden>Masukkan alamat jalan lengkap Anda.</span>
                </div>

                <div class="form-field">
                  <label class="form-label" for="co-city">Kota / Kabupaten <span class="form-required" aria-hidden="true">*</span></label>
                  <input
                    id="co-city"
                    class="form-input"
                    type="text"
                    name="city"
                    autocomplete="billing address-level2"
                    required
                    placeholder="mis. Kota Malang / Kab. Malang"
                    value="${escapeHtml(draft.city || "")}"
                    aria-invalid="false"
                    data-error="err-city"
                    enterkeyhint="next"
                  >
                  <span id="err-city" class="form-error" hidden>Masukkan kota atau kabupaten Anda.</span>
                </div>

                <div class="form-field">
                  <label class="form-label" for="co-province">Provinsi <span class="form-required" aria-hidden="true">*</span></label>
                  <input
                    id="co-province"
                    class="form-input"
                    type="text"
                    name="province"
                    autocomplete="billing address-level1"
                    required
                    placeholder="mis. Jawa Timur"
                    value="${escapeHtml(draft.province || "")}"
                    aria-invalid="false"
                    data-error="err-province"
                    enterkeyhint="next"
                  >
                  <span id="err-province" class="form-error" hidden>Masukkan nama provinsi Anda.</span>
                </div>

                <div class="form-field">
                  <label class="form-label" for="co-postal">Kode Pos <span class="form-required" aria-hidden="true">*</span></label>
                  <input
                    id="co-postal"
                    class="form-input"
                    type="text"
                    name="postalCode"
                    inputmode="numeric"
                    autocomplete="billing postal-code"
                    required
                    placeholder="65152"
                    value="${escapeHtml(draft.postalCode || "")}"
                    aria-invalid="false"
                    data-error="err-postal"
                    enterkeyhint="next"
                  >
                  <span id="err-postal" class="form-error" hidden>Masukkan kode pos Indonesia 5 digit yang valid.</span>
                </div>

                <div class="form-field">
                  <label class="form-label" for="co-notes">Catatan Pesanan (Opsional)</label>
                  <input
                    id="co-notes"
                    class="form-input"
                    type="text"
                    name="notes"
                    placeholder="Permintaan gilingan, takaran gula, patokan…"
                    value="${escapeHtml(draft.notes || "")}"
                    enterkeyhint="done"
                  >
                </div>
              </div>
            </fieldset>

            <!-- D. Metode Pembayaran Simulasi -->
            <fieldset class="checkout-section">
              <legend class="checkout-section__legend">4. Metode Pembayaran (Khusus Simulasi)</legend>
              <p class="meta-text">Tidak ada payment gateway asli yang terhubung. Pilih salah satu opsi pembayaran simulasi di bawah untuk menguji alur checkout lengkap.</p>

              <div class="choice-stack" data-payment-methods-list>
                ${STORE_CONFIG.paymentMethods
                  .map((method) => {
                    const disabled = method.pickupOnly && fulfillmentMethod !== "pickup";
                    return `
                      <label class="choice-card">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="${escapeHtml(method.id)}"
                          ${paymentMethodId === method.id ? "checked" : ""}
                          ${disabled ? "disabled" : ""}
                        >
                        <span class="choice-card__body">
                          <span class="choice-card__top">
                            <span class="choice-card__title">${escapeHtml(method.label)}</span>
                            ${method.pickupOnly ? `<span class="meta-text">Khusus Ambil di Toko</span>` : ""}
                          </span>
                          <span class="choice-card__desc">${escapeHtml(method.description)}</span>
                        </span>
                      </label>
                    `;
                  })
                  .join("")}
              </div>

              <div data-checkout-payment-preview></div>
            </fieldset>

            <button class="btn btn--primary checkout-submit-btn" type="submit" data-checkout-submit>
              Buat Pesanan Demo &amp; Lanjut Bayar
            </button>
          </form>

          <!-- Interactive Simulated Payment Stage (Shown after checkout validation passes) -->
          <div data-payment-simulator-mount hidden></div>
        </div>

        <!-- Sticky Synchronized Order Summary -->
        <aside class="checkout-summary" aria-labelledby="co-summary-title" data-checkout-summary></aside>
      </div>
    `;
  }

  buildCheckoutMarkup();

  const form = rootEl.querySelector("[data-checkout-form]");
  const errorSummaryEl = rootEl.querySelector("[data-checkout-error-summary]");
  const pickupPanel = rootEl.querySelector("[data-pickup-panel]");
  const deliveryPanel = rootEl.querySelector("[data-delivery-panel]");
  const separateDeliveryFields = rootEl.querySelector("[data-separate-delivery-fields]");
  const paymentPreviewEl = rootEl.querySelector("[data-checkout-payment-preview]");
  const simulatorMountEl = rootEl.querySelector("[data-payment-simulator-mount]");
  const summaryEl = rootEl.querySelector("[data-checkout-summary]");
  const submitBtn = rootEl.querySelector("[data-checkout-submit]");

  function collectFormDraft() {
    const fd = new FormData(form);
    const data = {
      fullName: String(fd.get("fullName") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
      address: String(fd.get("address") || "").trim(),
      city: String(fd.get("city") || "").trim(),
      province: String(fd.get("province") || "").trim(),
      postalCode: String(fd.get("postalCode") || "").trim(),
      notes: String(fd.get("notes") || "").trim(),
      fulfillmentMethod,
      pickupLocationId,
      sameAsBilling,
      deliveryAddress: String(fd.get("deliveryAddress") || "").trim(),
      deliveryCity: String(fd.get("deliveryCity") || "").trim(),
      deliveryPostalCode: String(fd.get("deliveryPostalCode") || "").trim(),
      paymentMethodId,
      selectedWallet,
    };
    saveDraft(data);
    return data;
  }

  function setFieldError(inputEl, message) {
    if (!inputEl) return;
    const errorId = inputEl.dataset.error;
    const errorEl = errorId ? document.getElementById(errorId) : null;
    if (message) {
      inputEl.setAttribute("aria-invalid", "true");
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.hidden = false;
        inputEl.setAttribute("aria-describedby", errorId);
      }
    } else {
      inputEl.setAttribute("aria-invalid", "false");
      if (errorEl) {
        errorEl.hidden = true;
      }
      inputEl.removeAttribute("aria-describedby");
    }
  }

  function validateField(inputEl) {
    if (!inputEl || inputEl.disabled) return null;
    // Skip hidden separate delivery fields when not applicable
    if (inputEl.closest("[hidden]")) {
      setFieldError(inputEl, null);
      return null;
    }

    const name = inputEl.name;
    const val = String(inputEl.value || "").trim();

    if (name === "fullName") {
      if (val.length < 2) {
        const msg = "Masukkan nama lengkap Anda (minimal 2 karakter).";
        setFieldError(inputEl, msg);
        return { el: inputEl, msg };
      }
    } else if (name === "email") {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
      if (!emailOk) {
        const msg = "Masukkan alamat email yang valid (mis. nama@contoh.com).";
        setFieldError(inputEl, msg);
        return { el: inputEl, msg };
      }
    } else if (name === "phone") {
      const digits = val.replace(/\D/g, "");
      if (digits.length < 9 || digits.length > 15) {
        const msg = "Masukkan nomor telepon yang valid (9 hingga 15 digit).";
        setFieldError(inputEl, msg);
        return { el: inputEl, msg };
      }
    } else if (name === "address" || name === "deliveryAddress") {
      if (val.length < 5) {
        const msg = "Masukkan alamat jalan yang lengkap (minimal 5 karakter).";
        setFieldError(inputEl, msg);
        return { el: inputEl, msg };
      }
    } else if (name === "city" || name === "deliveryCity") {
      if (val.length < 2) {
        const msg = "Masukkan nama kota atau kabupaten yang valid.";
        setFieldError(inputEl, msg);
        return { el: inputEl, msg };
      }
    } else if (name === "province") {
      if (val.length < 2) {
        const msg = "Masukkan nama provinsi Anda.";
        setFieldError(inputEl, msg);
        return { el: inputEl, msg };
      }
    } else if (name === "postalCode" || name === "deliveryPostalCode") {
      if (!/^\d{5}$/.test(val)) {
        const msg = "Masukkan kode pos 5 digit yang valid (mis. 65152).";
        setFieldError(inputEl, msg);
        return { el: inputEl, msg };
      }
    }

    setFieldError(inputEl, null);
    return null;
  }

  function validateAllFields() {
    const fieldNames = ["fullName", "email", "phone", "address", "city", "province", "postalCode"];
    if (fulfillmentMethod === "delivery" && !sameAsBilling) {
      fieldNames.push("deliveryAddress", "deliveryCity", "deliveryPostalCode");
    }

    const errors = [];
    for (const name of fieldNames) {
      const el = form.elements.namedItem(name);
      const err = validateField(el);
      if (err) errors.push(err);
    }

    if (fulfillmentMethod === "pickup" && !pickupLocationId) {
      errors.push({ el: null, msg: "Silakan pilih lokasi Ambil di Toko Dialectic." });
    }

    if (errors.length > 0) {
      errorSummaryEl.innerHTML = `
        <strong>Harap perbaiki ${errors.length} kolom sebelum melanjutkan:</strong>
        <ul>${errors.map((e) => `<li>${escapeHtml(e.msg)}</li>`).join("")}</ul>
      `;
      errorSummaryEl.hidden = false;
      const firstInput = errors.find((e) => e.el)?.el;
      if (firstInput) firstInput.focus();
      else errorSummaryEl.focus();
      return false;
    }

    errorSummaryEl.hidden = true;
    errorSummaryEl.innerHTML = "";
    return true;
  }

  function syncPaymentAvailability() {
    const cashRadio = form.querySelector('input[name="paymentMethod"][value="cash_on_pickup"]');
    if (!cashRadio) return;

    const disableCash = fulfillmentMethod !== "pickup";
    cashRadio.disabled = disableCash;
    if (disableCash && paymentMethodId === "cash_on_pickup") {
      paymentMethodId = "qris_demo";
      const qrisRadio = form.querySelector('input[name="paymentMethod"][value="qris_demo"]');
      if (qrisRadio) qrisRadio.checked = true;
      showNotification({
        type: "info",
        message: "Dialihkan ke QRIS Demo karena Bayar di Tempat hanya tersedia untuk opsi Ambil di Toko.",
      });
    }
  }

  function renderOrderSummary() {
    const currentCart = getCart();
    if (currentCart.items.length === 0) {
      renderEmptyGuard();
      return;
    }

    const totals = calculateCartTotals(currentCart, { fulfillmentMethod });

    // Update delivery fee display inside fulfillment card
    const deliveryFeeEl = rootEl.querySelector("[data-delivery-fee-label]");
    if (deliveryFeeEl) {
      const deliveryTotals = calculateCartTotals(currentCart, { fulfillmentMethod: "delivery" });
      deliveryFeeEl.textContent = deliveryTotals.freeShippingApplied
        ? "Gratis (Demo)"
        : formatIDR(deliveryTotals.shippingFee);
    }

    // Update submit CTA with exact dynamic total
    if (submitBtn) {
      submitBtn.textContent = `Buat Pesanan Demo & Lanjut Bayar · ${formatIDR(totals.total)}`;
    }

    // Render live payment method preview box
    renderPaymentMethodDetails(paymentPreviewEl, {
      methodId: paymentMethodId,
      total: totals.total,
      selectedWallet,
      onWalletChange: (wallet) => {
        selectedWallet = wallet;
        collectFormDraft();
        renderOrderSummary();
      },
    });

    const itemsHtml = currentCart.items
      .map((line) => {
        const attrs = formatAttributesLabel(line.attributes);
        return `
          <li class="checkout-item">
            <img class="checkout-item__img" src="${resolveSitePath(line.image)}" alt="${escapeHtml(line.name)}" width="56" height="70" loading="lazy">
            <div>
              <p class="checkout-item__name">${escapeHtml(line.name)}</p>
              ${attrs ? `<p class="checkout-item__meta">${escapeHtml(attrs)}</p>` : ""}
              <p class="checkout-item__meta tabular">Jumlah ${line.quantity} × ${formatIDR(line.unitPrice)}</p>
            </div>
            <span class="checkout-item__price tabular">${formatIDR(line.lineSubtotal)}</span>
          </li>
        `;
      })
      .join("");

    const shippingLabel =
      fulfillmentMethod === "pickup"
        ? "Biaya Ambil di Toko"
        : totals.freeShippingApplied
          ? "Pengiriman Lokal (Gratis Demo)"
          : "Biaya Pengiriman Lokal (Demo)";

    summaryEl.innerHTML = `
      <h2 id="co-summary-title" class="checkout-summary__title">Ringkasan Pesanan</h2>
      <ul class="checkout-items-list">${itemsHtml}</ul>

      <div class="checkout-coupon-inline">
        <label class="visually-hidden" for="co-coupon-input">Kode kupon</label>
        <input
          id="co-coupon-input"
          type="text"
          placeholder="Kode kupon (DIA10)"
          autocomplete="off"
          data-co-coupon-input
          ${inPaymentStage ? "disabled" : ""}
        >
        <button class="btn btn--outline" type="button" data-co-coupon-apply ${inPaymentStage ? "disabled" : ""}>Terapkan</button>
      </div>
      ${
        totals.coupon
          ? `
            <div class="coupon-active-pill" style="padding: var(--space-2) var(--space-3); background: var(--color-success-bg); color: var(--color-success); display: flex; justify-content: space-between; align-items: center; font-size: var(--text-sm);">
              <span><strong>${escapeHtml(totals.coupon.code)}</strong> aktif</span>
              ${
                inPaymentStage
                  ? ""
                  : `<button type="button" data-co-coupon-remove style="text-decoration: underline; font-weight: 600;">Hapus</button>`
              }
            </div>
          `
          : ""
      }

      <div class="checkout-ledger">
        <div class="checkout-ledger__row">
          <span>Subtotal</span>
          <span class="tabular">${formatIDR(totals.subtotal)}</span>
        </div>
        ${
          totals.discount > 0
            ? `
              <div class="checkout-ledger__row checkout-ledger__row--discount">
                <span>Diskon (${escapeHtml(totals.coupon.code)})</span>
                <span class="tabular">${formatIDR(-totals.discount)}</span>
              </div>
            `
            : ""
        }
        <div class="checkout-ledger__row">
          <span>${escapeHtml(shippingLabel)}</span>
          <span class="tabular">${formatIDR(totals.shippingFee)}</span>
        </div>
        <div class="checkout-ledger__row">
          <span>${escapeHtml(STORE_CONFIG.taxLabel)}</span>
          <span class="tabular">${formatIDR(totals.tax)}</span>
        </div>
        <div class="checkout-ledger__row checkout-ledger__row--total">
          <span>Total</span>
          <span class="tabular">${formatIDR(totals.total)}</span>
        </div>
      </div>

      <a class="text-link" href="cart.html">Ubah Keranjang Belanja</a>
    `;

    // Remove any inline styles cleanly by swapping with utility classes if present
    const pill = summaryEl.querySelector(".coupon-active-pill");
    if (pill) {
      pill.removeAttribute("style");
      const btn = pill.querySelector("button");
      if (btn) btn.removeAttribute("style");
    }

    summaryEl.querySelector("[data-co-coupon-apply]")?.addEventListener("click", () => {
      const code = summaryEl.querySelector("[data-co-coupon-input]")?.value || "";
      const res = applyCoupon(code);
      if (!res.ok) {
        showNotification({ type: "error", title: "Kupon tidak diterapkan", message: res.error });
        return;
      }
      showNotification({ type: "success", title: "Kupon diterapkan", message: res.message });
    });

    summaryEl.querySelector("[data-co-coupon-remove]")?.addEventListener("click", () => {
      const res = removeCoupon();
      if (res.ok) {
        showNotification({ type: "info", message: `Kupon ${res.removedCode} telah dihapus.` });
      }
    });
  }

  // Event listeners for form state & validation
  form.addEventListener("change", (event) => {
    const target = event.target;
    if (target.name === "fulfillmentMethod") {
      fulfillmentMethod = target.value === "delivery" ? "delivery" : "pickup";
      pickupPanel.hidden = fulfillmentMethod !== "pickup";
      deliveryPanel.hidden = fulfillmentMethod !== "delivery";
      syncPaymentAvailability();
      collectFormDraft();
      renderOrderSummary();
      return;
    }

    if (target.name === "pickupLocation") {
      pickupLocationId = target.value;
      collectFormDraft();
      return;
    }

    if (target.name === "sameAsBilling") {
      sameAsBilling = target.checked;
      separateDeliveryFields.hidden = sameAsBilling;
      collectFormDraft();
      return;
    }

    if (target.name === "paymentMethod") {
      paymentMethodId = target.value;
      collectFormDraft();
      renderOrderSummary();
    }
  });

  form.addEventListener(
    "blur",
    (event) => {
      const target = event.target;
      if (target.matches("input, textarea, select") && target.value.trim() !== "") {
        validateField(target);
      }
      collectFormDraft();
    },
    true
  );

  form.addEventListener("input", (event) => {
    const target = event.target;
    if (target.getAttribute("aria-invalid") === "true") {
      validateField(target);
    }
    collectFormDraft();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = collectFormDraft();

    if (!validateAllFields()) {
      showNotification({
        type: "error",
        title: "Periksa kolom wajib",
        message: "Harap lengkapi kolom checkout yang ditandai sebelum melanjutkan ke pembayaran.",
      });
      return;
    }

    const currentCart = getCart();
    if (currentCart.items.length === 0) {
      renderEmptyGuard();
      return;
    }

    const totals = calculateCartTotals(currentCart, { fulfillmentMethod });
    inPaymentStage = true;
    form.hidden = true;
    simulatorMountEl.hidden = false;
    renderOrderSummary();

    mountPaymentSimulator(simulatorMountEl, {
      methodId: paymentMethodId,
      selectedWallet,
      total: totals.total,
      onEditDetails: () => {
        inPaymentStage = false;
        simulatorMountEl.hidden = true;
        form.hidden = false;
        renderOrderSummary();
      },
      onPaymentSuccess: (paymentOutcome) => {
        const selectedPickup =
          STORE_CONFIG.fulfillment.pickup.locations.find((l) => l.id === pickupLocationId) ||
          STORE_CONFIG.fulfillment.pickup.locations[0];

        const deliveryAddressBlock = sameAsBilling
          ? {
              address: formData.address,
              city: formData.city,
              province: formData.province,
              postalCode: formData.postalCode,
            }
          : {
              address: formData.deliveryAddress,
              city: formData.deliveryCity,
              province: formData.province,
              postalCode: formData.deliveryPostalCode,
            };

        const fulfillmentRecord =
          fulfillmentMethod === "pickup"
            ? {
                method: "pickup",
                label: STORE_CONFIG.fulfillment.pickup.label,
                locationName: selectedPickup.name,
                locationAddress: selectedPickup.address,
                locationHours: selectedPickup.hours,
                estimate: STORE_CONFIG.fulfillment.pickup.estimate,
              }
            : {
                method: "delivery",
                label: STORE_CONFIG.fulfillment.delivery.label,
                deliveryAddress: deliveryAddressBlock,
                estimate: STORE_CONFIG.fulfillment.delivery.estimate,
              };

        const order = createDemoOrder({
          customer: {
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
          },
          billingAddress: {
            address: formData.address,
            city: formData.city,
            province: formData.province,
            postalCode: formData.postalCode,
          },
          fulfillment: fulfillmentRecord,
          payment: paymentOutcome,
          items: currentCart.items,
          totals,
          notes: formData.notes,
        });

        clearCart();
        clearDraft();
        window.location.href = `order-confirmation.html?order=${encodeURIComponent(order.orderId)}`;
      },
    });
  });

  window.addEventListener(CART_UPDATED_EVENT, () => {
    if (!inPaymentStage) renderOrderSummary();
  });

  syncPaymentAvailability();
  renderOrderSummary();
}

document.addEventListener("DOMContentLoaded", initCheckoutPage);
