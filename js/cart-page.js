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
          <h2 class="section-heading">Your shopping bag is empty.</h2>
          <p class="prose">
            Explore Dialectic Coffee's Malang highland single-origin beans, daily manual brews, signature Es Kopi, and home-brew gear.
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: var(--space-3);">
            <a class="btn btn--primary" href="shop.html">Continue Shopping</a>
            <a class="btn btn--outline" href="../index.html">Back to Home</a>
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
              <a class="cart-line__thumb" href="${detailHref}" aria-label="View ${escapeHtml(line.name)}">
                <img src="${resolveSitePath(line.image)}" alt="${escapeHtml(line.name)}" width="84" height="105" loading="lazy">
              </a>
              <div class="cart-line__details">
                <h2 class="cart-line__title"><a href="${detailHref}">${escapeHtml(line.name)}</a></h2>
                ${attrs ? `<p class="cart-line__attrs">${escapeHtml(attrs)}</p>` : ""}
                <p class="cart-line__sku tabular">SKU: ${escapeHtml(line.sku)}</p>
                <p class="cart-line__unit-price tabular">
                  ${formatIDR(line.unitPrice)} each
                  ${
                    line.onSale
                      ? `<span class="cart-line__regular-price">${formatIDR(line.regularPrice)}</span>`
                      : ""
                  }
                </p>
              </div>
            </div>

            <div class="cart-line__qty">
              <div class="qty-stepper" role="group" aria-label="Quantity for ${escapeHtml(line.name)}">
                <button
                  class="qty-stepper__btn"
                  type="button"
                  data-qty-dec="${escapeHtml(line.key)}"
                  aria-label="Decrease quantity of ${escapeHtml(line.name)}"
                >−</button>
                <label class="visually-hidden" for="qty-${escapeHtml(line.key)}">Quantity for ${escapeHtml(line.name)}</label>
                <input
                  id="qty-${escapeHtml(line.key)}"
                  class="qty-stepper__input tabular"
                  type="text"
                  inputmode="numeric"
                  pattern="[0-9]*"
                  value="${line.quantity}"
                  data-qty-input="${escapeHtml(line.key)}"
                  aria-label="Quantity for ${escapeHtml(line.name)}"
                >
                <button
                  class="qty-stepper__btn"
                  type="button"
                  data-qty-inc="${escapeHtml(line.key)}"
                  ${line.quantity >= line.maxStock ? "disabled" : ""}
                  aria-label="Increase quantity of ${escapeHtml(line.name)}"
                >+</button>
              </div>
              <span class="cart-line__stock-cap tabular">Max stock: ${line.maxStock}</span>
            </div>

            <div class="cart-line__subtotal-col">
              <span class="cart-line__subtotal tabular">${formatIDR(line.lineSubtotal)}</span>
              <button
                class="cart-line__remove"
                type="button"
                data-remove-line="${escapeHtml(line.key)}"
              >
                Remove
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    const demoCouponHintsHtml = STORE_CONFIG.demoMode
      ? `
        <div class="coupon-hints" data-demo-only>
          <span>Demo codes:</span>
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
          <button type="button" data-coupon-remove>Remove</button>
        </div>
      `
      : "";

    const clearControlHtml = confirmClearOpen
      ? `
        <div class="cart-clear-confirm">
          <span class="meta-text">Remove all items?</span>
          <button class="btn btn--primary" type="button" data-clear-confirm>Confirm Clear Cart</button>
          <button class="btn btn--outline" type="button" data-clear-cancel>Cancel</button>
        </div>
      `
      : `<button class="btn btn--outline" type="button" data-clear-open>Clear Cart</button>`;

    rootEl.innerHTML = `
      <div class="cart-layout">
        <section aria-label="Shopping bag items">
          <div class="cart-lines-head" aria-hidden="true">
            <span>Product</span>
            <span>Quantity</span>
            <span>Subtotal</span>
          </div>

          <div>${linesHtml}</div>

          <div class="cart-lines-footer">
            <a class="text-link" href="shop.html">Continue Shopping</a>
            ${clearControlHtml}
          </div>
        </section>

        <aside class="cart-summary" aria-labelledby="cart-summary-heading">
          <h2 id="cart-summary-heading" class="cart-summary__title">Order Summary</h2>

          <form class="coupon-box" data-coupon-form novalidate>
            <label class="coupon-box__label" for="cart-coupon-input">Promo / Demo Coupon</label>
            <div class="coupon-box__row">
              <input
                id="cart-coupon-input"
                class="coupon-box__input"
                type="text"
                name="coupon"
                placeholder="Enter code (e.g. DIA10)"
                autocomplete="off"
                autocorrect="off"
                autocapitalize="characters"
                spellcheck="false"
                data-coupon-input
              >
              <button class="btn btn--outline" type="submit">Apply</button>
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
              <span>Subtotal (${cart.itemCount} ${cart.itemCount === 1 ? "item" : "items"})</span>
              <span class="tabular">${formatIDR(totals.subtotal)}</span>
            </div>
            ${
              totals.discount > 0
                ? `
                  <div class="summary-row summary-row--discount">
                    <span>Discount (${escapeHtml(totals.coupon.code)})</span>
                    <span class="tabular">${formatIDR(-totals.discount)}</span>
                  </div>
                `
                : ""
            }
            <div class="summary-row">
              <span>Fulfillment Fee</span>
              <span class="tabular">Pickup Rp 0 · Delivery from ${formatIDR(STORE_CONFIG.fulfillment.delivery.fee)}</span>
            </div>
            <div class="summary-row">
              <span>${escapeHtml(STORE_CONFIG.taxLabel)}</span>
              <span class="tabular">${formatIDR(totals.tax)}</span>
            </div>
            <div class="summary-row summary-row--total">
              <span>Estimated Total</span>
              <span class="tabular">${formatIDR(totals.total)}</span>
            </div>
          </div>

          <div class="cart-summary__actions">
            <a class="btn btn--primary" href="checkout.html">Proceed to Checkout</a>
            <a class="btn btn--outline" href="shop.html">Continue Shopping</a>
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
        showNotification({ type: "info", message: `${line.name} removed from your bag.` });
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
        showNotification({ type: "info", message: `${line.name} removed from your bag.` });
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
      showNotification({ type: "info", title: "Cart cleared", message: "All items were removed from your bag." });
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
        couponFeedback = { type: "success", message: `Coupon ${res.removedCode} removed.` };
        showNotification({ type: "info", message: `Coupon ${res.removedCode} removed.` });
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
      showNotification({ type: "error", message: "Enter a whole number for quantity." });
      return;
    }

    const res = updateCartItemQuantity(key, parsed);
    if (res.removed) {
      showNotification({
        type: "info",
        message: `${line.name} removed after quantity was set to 0.`,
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
      showNotification({ type: "error", title: "Coupon not applied", message: res.error });
      render();
      return;
    }

    couponFeedback = { type: "success", message: res.message };
    showNotification({ type: "success", title: "Coupon applied", message: res.message });
    render();
  });

  window.addEventListener(CART_UPDATED_EVENT, render);
  render();
}

document.addEventListener("DOMContentLoaded", initCartPage);
