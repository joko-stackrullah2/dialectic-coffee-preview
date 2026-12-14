/**
 * Dialectic Coffee & Roastery — Dedicated Shopping Cart Page Controller
 *
 * Powers full line-item quantity controls (buttons + direct numeric input),
 * stock cap warnings, zero-quantity removal, clear-cart confirmation, demo
 * coupon engine, and live IDR total calculations.
 */

import { formatIDR, resolveSitePath, STORE_CONFIG } from "./config.js";
import {
  CART_UPDATED_EVENT,
  getCart,
  calculateCartTotals,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
} from "./cart.js";
import { formatAttributesLabel } from "./products.js";
import { showNotification } from "./notifications.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function initCartPage() {
  const rootEl = document.querySelector("[data-cart-page-root]");
  if (!rootEl) return;

  let couponFeedback = { type: "", message: "" };
  let confirmClearOpen = false;

  function render() {
    const cart = getCart();

    if (cart.items.length === 0) {
      confirmClearOpen = false;
      couponFeedback = { type: "", message: "" };
      rootEl.innerHTML = `
        <div class="cart-empty">
          <h2 class="section-heading">Keranjang belanja Anda masih kosong.</h2>
          <p class="prose">
            Jelajahi biji kopi single origin dataran tinggi Malang, manual brew harian, signature Es Kopi, dan alat seduh rumahan dari Dialectic Coffee.
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: var(--space-3);">
            <a class="btn btn--primary" href="shop.html">Lanjut Belanja</a>
            <a class="btn btn--outline" href="../index.html">Kembali ke Beranda</a>
          </div>
        </div>
      `;
      // Remove inline style cleanly via class:
      const btnWrap = rootEl.querySelector(".cart-empty > div");
      if (btnWrap) {
        btnWrap.removeAttribute("style");
        btnWrap.className = "cart-clear-confirm";
      }
      return;
    }

    const totals = calculateCartTotals(cart, { fulfillmentMethod: "pickup" });

    const linesHtml = cart.items
      .map((line) => {
        const attrs = formatAttributesLabel(line.attributes);
        const detailHref = `product.html?slug=${encodeURIComponent(line.slug)}${
          line.variationId ? `&variant=${encodeURIComponent(line.variationId)}` : ""
        }`;
        return `
          <article class="cart-line" data-cart-line="${escapeHtml(line.key)}">
            <div class="cart-line__product">
              <a class="cart-line__thumb" href="${detailHref}" aria-label="Lihat ${escapeHtml(line.name)}">
                <img src="${resolveSitePath(line.image)}" alt="${escapeHtml(line.name)}" width="84" height="105" loading="lazy">
              </a>
              <div class="cart-line__details">
                <h2 class="cart-line__title"><a href="${detailHref}">${escapeHtml(line.name)}</a></h2>
                ${attrs ? `<p class="cart-line__attrs">${escapeHtml(attrs)}</p>` : ""}
                <p class="cart-line__sku tabular">SKU: ${escapeHtml(line.sku)}</p>
                <p class="cart-line__unit-price tabular">
                  ${formatIDR(line.unitPrice)} / item
                  ${
                    line.onSale
                      ? `<span class="cart-line__regular-price">${formatIDR(line.regularPrice)}</span>`
                      : ""
                  }
                </p>
              </div>
            </div>

            <div class="cart-line__qty">
              <div class="qty-stepper" role="group" aria-label="Jumlah untuk ${escapeHtml(line.name)}">
                <button
                  class="qty-stepper__btn"
                  type="button"
                  data-qty-dec="${escapeHtml(line.key)}"
                  aria-label="Kurangi jumlah ${escapeHtml(line.name)}"
                >−</button>
                <label class="visually-hidden" for="qty-${escapeHtml(line.key)}">Jumlah untuk ${escapeHtml(line.name)}</label>
                <input
                  id="qty-${escapeHtml(line.key)}"
                  class="qty-stepper__input tabular"
                  type="text"
                  inputmode="numeric"
                  pattern="[0-9]*"
                  value="${line.quantity}"
                  data-qty-input="${escapeHtml(line.key)}"
                  aria-label="Jumlah untuk ${escapeHtml(line.name)}"
                >
                <button
                  class="qty-stepper__btn"
                  type="button"
                  data-qty-inc="${escapeHtml(line.key)}"
                  ${line.quantity >= line.maxStock ? "disabled" : ""}
                  aria-label="Tambah jumlah ${escapeHtml(line.name)}"
                >+</button>
              </div>
              <span class="cart-line__stock-cap tabular">Stok maks: ${line.maxStock}</span>
            </div>

            <div class="cart-line__subtotal-col">
              <span class="cart-line__subtotal tabular">${formatIDR(line.lineSubtotal)}</span>
              <button
                class="cart-line__remove"
                type="button"
                data-remove-line="${escapeHtml(line.key)}"
              >
                Hapus
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    const demoCouponHintsHtml = STORE_CONFIG.demoMode
      ? `
        <div class="coupon-hints" data-demo-only>
          <span>Kode demo:</span>
          ${Object.keys(STORE_CONFIG.coupons)
            .map(
              (code) =>
                `<button class="coupon-hint-btn" type="button" data-coupon-fill="${escapeHtml(code)}">${escapeHtml(code)}</button>`
            )
            .join("")}
        </div>
      `
      : "";

    const activeCouponHtml = totals.coupon
      ? `
        <div class="coupon-active-pill">
          <span><strong>${escapeHtml(totals.coupon.code)}</strong> · ${escapeHtml(totals.coupon.label)}</span>
          <button type="button" data-coupon-remove>Hapus</button>
        </div>
      `
      : "";

    const clearControlHtml = confirmClearOpen
      ? `
        <div class="cart-clear-confirm">
          <span class="meta-text">Hapus semua item?</span>
          <button class="btn btn--primary" type="button" data-clear-confirm>Ya, Kosongkan Keranjang</button>
          <button class="btn btn--outline" type="button" data-clear-cancel>Batal</button>
        </div>
      `
      : `<button class="btn btn--outline" type="button" data-clear-open>Kosongkan Keranjang</button>`;

    rootEl.innerHTML = `
      <div class="cart-layout">
        <section aria-label="Daftar item di keranjang belanja">
          <div class="cart-lines-head" aria-hidden="true">
            <span>Produk</span>
            <span>Jumlah</span>
            <span>Subtotal</span>
          </div>

          <div>${linesHtml}</div>

          <div class="cart-lines-footer">
            <a class="text-link" href="shop.html">Lanjut Belanja</a>
            ${clearControlHtml}
          </div>
        </section>

        <aside class="cart-summary" aria-labelledby="cart-summary-heading">
          <h2 id="cart-summary-heading" class="cart-summary__title">Ringkasan Pesanan</h2>

          <form class="coupon-box" data-coupon-form novalidate>
            <label class="coupon-box__label" for="cart-coupon-input">Kupon Promo / Demo</label>
            <div class="coupon-box__row">
              <input
                id="cart-coupon-input"
                class="coupon-box__input"
                type="text"
                name="coupon"
                placeholder="Masukkan kode (mis. DIA10)"
                autocomplete="off"
                autocorrect="off"
                autocapitalize="characters"
                spellcheck="false"
                data-coupon-input
              >
              <button class="btn btn--outline" type="submit">Terapkan</button>
            </div>
            ${
              couponFeedback.message
                ? `<p class="coupon-box__feedback is-${couponFeedback.type}" role="status" aria-live="polite">${escapeHtml(couponFeedback.message)}</p>`
                : ""
            }
            ${activeCouponHtml}
            ${demoCouponHintsHtml}
          </form>

          <div class="summary-ledger">
            <div class="summary-row">
              <span>Subtotal (${cart.itemCount} item)</span>
              <span class="tabular">${formatIDR(totals.subtotal)}</span>
            </div>
            ${
              totals.discount > 0
                ? `
                  <div class="summary-row summary-row--discount">
                    <span>Diskon (${escapeHtml(totals.coupon.code)})</span>
                    <span class="tabular">${formatIDR(-totals.discount)}</span>
                  </div>
                `
                : ""
            }
            <div class="summary-row">
              <span>Biaya Pengiriman</span>
              <span class="tabular">Ambil di Toko Rp 0 · Antar mulai ${formatIDR(STORE_CONFIG.fulfillment.delivery.fee)}</span>
            </div>
            <div class="summary-row">
              <span>${escapeHtml(STORE_CONFIG.taxLabel)}</span>
              <span class="tabular">${formatIDR(totals.tax)}</span>
            </div>
            <div class="summary-row summary-row--total">
              <span>Estimasi Total</span>
              <span class="tabular">${formatIDR(totals.total)}</span>
            </div>
          </div>

          <div class="cart-summary__actions">
            <a class="btn btn--primary" href="checkout.html">Lanjut ke Checkout</a>
            <a class="btn btn--outline" href="shop.html">Lanjut Belanja</a>
          </div>
        </aside>
      </div>
    `;
  }

  rootEl.addEventListener("click", (event) => {
    const decBtn = event.target.closest("[data-qty-dec]");
    if (decBtn) {
      const key = decBtn.dataset.qtyDec;
      const line = getCart().items.find((i) => i.key === key);
      if (!line) return;
      const res = updateCartItemQuantity(key, line.quantity - 1);
      if (res.removed) {
        showNotification({ type: "info", message: `${line.name} dihapus dari keranjang belanja.` });
      }
      return;
    }

    const incBtn = event.target.closest("[data-qty-inc]");
    if (incBtn) {
      const key = incBtn.dataset.qtyInc;
      const line = getCart().items.find((i) => i.key === key);
      if (!line) return;
      const res = updateCartItemQuantity(key, line.quantity + 1);
      if (res.warning) {
        showNotification({ type: "warning", message: res.warning });
      }
      return;
    }

    const removeBtn = event.target.closest("[data-remove-line]");
    if (removeBtn) {
      const key = removeBtn.dataset.removeLine;
      const line = getCart().items.find((i) => i.key === key);
      removeCartItem(key);
      if (line) {
        showNotification({ type: "info", message: `${line.name} dihapus dari keranjang belanja.` });
      }
      return;
    }

    if (event.target.closest("[data-clear-open]")) {
      confirmClearOpen = true;
      render();
      return;
    }

    if (event.target.closest("[data-clear-cancel]")) {
      confirmClearOpen = false;
      render();
      return;
    }

    if (event.target.closest("[data-clear-confirm]")) {
      clearCart();
      showNotification({ type: "info", title: "Keranjang dikosongkan", message: "Semua item telah dihapus dari keranjang belanja Anda." });
      return;
    }

    const hintBtn = event.target.closest("[data-coupon-fill]");
    if (hintBtn) {
      const input = rootEl.querySelector("[data-coupon-input]");
      if (input) {
        input.value = hintBtn.dataset.couponFill;
        input.focus();
      }
      return;
    }

    if (event.target.closest("[data-coupon-remove]")) {
      const res = removeCoupon();
      if (res.ok) {
        couponFeedback = { type: "success", message: `Kupon ${res.removedCode} telah dihapus.` };
        showNotification({ type: "info", message: `Kupon ${res.removedCode} telah dihapus.` });
        render();
      }
    }
  });

  // Direct manual quantity input handling (including stock cap and zero removal)
  rootEl.addEventListener("change", (event) => {
    const qtyInput = event.target.closest("[data-qty-input]");
    if (!qtyInput) return;

    const key = qtyInput.dataset.qtyInput;
    const line = getCart().items.find((i) => i.key === key);
    if (!line) return;

    const parsed = Number.parseInt(qtyInput.value.trim(), 10);
    if (!Number.isFinite(parsed)) {
      qtyInput.value = String(line.quantity);
      showNotification({ type: "error", message: "Masukkan angka bulat untuk jumlah item." });
      return;
    }

    const res = updateCartItemQuantity(key, parsed);
    if (res.removed) {
      showNotification({
        type: "info",
        message: `${line.name} dihapus setelah jumlah diatur ke 0.`,
      });
    } else if (res.warning) {
      showNotification({ type: "warning", message: res.warning });
    }
  });

  // Coupon submission
  rootEl.addEventListener("submit", (event) => {
    const couponForm = event.target.closest("[data-coupon-form]");
    if (!couponForm) return;
    event.preventDefault();

    const input = couponForm.querySelector("[data-coupon-input]");
    const code = input ? input.value : "";
    const res = applyCoupon(code);

    if (!res.ok) {
      couponFeedback = { type: "error", message: res.error };
      showNotification({ type: "error", title: "Kupon tidak diterapkan", message: res.error });
      render();
      return;
    }

    couponFeedback = { type: "success", message: res.message };
    showNotification({ type: "success", title: "Kupon diterapkan", message: res.message });
    render();
  });

  window.addEventListener(CART_UPDATED_EVENT, render);
  render();
}

document.addEventListener("DOMContentLoaded", initCartPage);
