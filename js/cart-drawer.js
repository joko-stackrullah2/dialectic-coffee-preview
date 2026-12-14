/**
 * Dialectic Coffee & Roastery — Global Mini-Cart Drawer (<dialog>) & Badge Sync
 *
 * Mounts once across all pages using a native modal <dialog> so scroll containment,
 * top-layer focus trapping, Escape dismiss, and backdrop click dismiss work cleanly
 * without body-overflow scrollbar shifts.
 */

import { formatIDR, resolveSitePath, STORE_CONFIG } from "./config.js";
import {
  CART_UPDATED_EVENT,
  getCart,
  calculateCartTotals,
  updateCartItemQuantity,
  removeCartItem,
} from "./cart.js";
import { formatAttributesLabel } from "./products.js";
import { showNotification } from "./notifications.js";

let dialogEl = null;
let countBadgeSelector = "[data-cart-count]";
let lastCount = null;

function createDrawerMarkup() {
  const dialog = document.createElement("dialog");
  dialog.id = "cart-drawer";
  dialog.className = "cart-drawer";
  dialog.setAttribute("aria-labelledby", "cart-drawer-title");

  dialog.innerHTML = `
    <div class="cart-drawer__shell">
      <div class="cart-drawer__header">
        <div>
          <h2 id="cart-drawer-title" class="cart-drawer__title">Your Bag</h2>
          <p class="cart-drawer__subtitle tabular" data-drawer-count-text>0 items</p>
        </div>
        <button class="cart-drawer__close" type="button" data-cart-drawer-close aria-label="Close shopping bag">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
          </svg>
        </button>
      </div>

      ${
        STORE_CONFIG.demoMode
          ? `<div class="cart-drawer__demo-note">Demo Storefront · Local cart &amp; simulated checkout</div>`
          : ""
      }

      <div class="cart-drawer__body" data-cart-drawer-body></div>

      <div class="cart-drawer__footer" data-cart-drawer-footer hidden>
        <div class="cart-drawer__totals">
          <div class="cart-drawer__row">
            <span>Subtotal</span>
            <strong class="tabular" data-drawer-subtotal>Rp 0</strong>
          </div>
          <div class="cart-drawer__row cart-drawer__row--discount" data-drawer-discount-row hidden>
            <span data-drawer-coupon-label>Discount</span>
            <strong class="tabular" data-drawer-discount>−Rp 0</strong>
          </div>
          <p class="cart-drawer__note">Pickup fee, delivery estimate &amp; demo payment selected at checkout.</p>
        </div>
        <div class="cart-drawer__actions">
          <a class="btn btn--primary cart-drawer__cta" href="${resolveSitePath("pages/checkout.html")}">
            Proceed to Checkout
          </a>
          <a class="btn btn--outline cart-drawer__cta" href="${resolveSitePath("pages/cart.html")}">
            View Full Cart
          </a>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);
  return dialog;
}

function renderDrawer(cart) {
  if (!dialogEl) return;

  const bodyEl = dialogEl.querySelector("[data-cart-drawer-body]");
  const footerEl = dialogEl.querySelector("[data-cart-drawer-footer]");
  const countTextEl = dialogEl.querySelector("[data-drawer-count-text]");
  const subtotalEl = dialogEl.querySelector("[data-drawer-subtotal]");
  const discountRowEl = dialogEl.querySelector("[data-drawer-discount-row]");
  const couponLabelEl = dialogEl.querySelector("[data-drawer-coupon-label]");
  const discountEl = dialogEl.querySelector("[data-drawer-discount]");

  countTextEl.textContent = `${cart.itemCount} ${cart.itemCount === 1 ? "item" : "items"}`;

  if (cart.items.length === 0) {
    footerEl.hidden = true;
    bodyEl.innerHTML = `
      <div class="cart-drawer__empty">
        <p class="cart-drawer__empty-title">Your bag is currently empty.</p>
        <p class="meta-text">Explore fresh Malang single-origin coffee beans, manual brews, and signature iced coffee.</p>
        <a class="btn btn--primary" href="${resolveSitePath("pages/shop.html")}">Browse Online Shop</a>
      </div>
    `;
    return;
  }

  footerEl.hidden = false;
  const totals = calculateCartTotals(cart, { fulfillmentMethod: "pickup" });
  subtotalEl.textContent = formatIDR(totals.subtotal);

  if (totals.discount > 0 && totals.coupon) {
    discountRowEl.hidden = false;
    discountRowEl.style.removeProperty("display");
    couponLabelEl.textContent = `Coupon (${totals.coupon.code})`;
    discountEl.textContent = formatIDR(-totals.discount);
  } else {
    discountRowEl.hidden = true;
    discountRowEl.style.display = "none";
  }

  const list = document.createElement("ul");
  list.className = "cart-drawer__list";

  cart.items.forEach((line) => {
    const li = document.createElement("li");
    li.className = "drawer-item";
    const attrsText = formatAttributesLabel(line.attributes);
    const productHref = `${resolveSitePath("pages/product.html")}?slug=${encodeURIComponent(line.slug)}${
      line.variationId ? `&variant=${encodeURIComponent(line.variationId)}` : ""
    }`;

    li.innerHTML = `
      <a class="drawer-item__media" href="${productHref}" aria-label="View ${escapeHtml(line.name)}">
        <img src="${resolveSitePath(line.image)}" alt="${escapeHtml(line.name)}" width="72" height="90" decoding="sync">
      </a>
      <div class="drawer-item__info">
        <div class="drawer-item__top">
          <a class="drawer-item__name" href="${productHref}">${escapeHtml(line.name)}</a>
          <button
            class="drawer-item__remove"
            type="button"
            data-drawer-remove="${escapeHtml(line.key)}"
            aria-label="Remove ${escapeHtml(line.name)} from bag"
          >
            Remove
          </button>
        </div>
        ${attrsText ? `<p class="drawer-item__attrs">${escapeHtml(attrsText)}</p>` : ""}
        <div class="drawer-item__bottom">
          <div class="qty-stepper qty-stepper--compact" role="group" aria-label="Quantity for ${escapeHtml(line.name)}">
            <button
              class="qty-stepper__btn"
              type="button"
              data-drawer-qty-dec="${escapeHtml(line.key)}"
              aria-label="Decrease quantity of ${escapeHtml(line.name)}"
            >−</button>
            <span class="qty-stepper__value tabular" aria-live="polite">${line.quantity}</span>
            <button
              class="qty-stepper__btn"
              type="button"
              data-drawer-qty-inc="${escapeHtml(line.key)}"
              ${line.quantity >= line.maxStock ? "disabled" : ""}
              aria-label="Increase quantity of ${escapeHtml(line.name)}"
            >+</button>
          </div>
          <span class="drawer-item__price tabular">${formatIDR(line.lineSubtotal)}</span>
        </div>
      </div>
    `;
    list.appendChild(li);
  });

  bodyEl.replaceChildren(list);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function syncCartBadges(cart = getCart()) {
  const badges = document.querySelectorAll(countBadgeSelector);
  const changed = lastCount !== null && lastCount !== cart.itemCount;
  lastCount = cart.itemCount;

  badges.forEach((badge) => {
    badge.textContent = String(cart.itemCount);
    badge.classList.toggle("is-empty", cart.itemCount === 0);
    if (changed) {
      badge.classList.remove("is-bumped");
      void badge.offsetWidth;
      badge.classList.add("is-bumped");
    }
  });

  document.querySelectorAll("[data-cart-trigger]").forEach((btn) => {
    btn.setAttribute(
      "aria-label",
      `Open shopping bag (${cart.itemCount} ${cart.itemCount === 1 ? "item" : "items"})`
    );
  });
}

export function openCartDrawer() {
  if (!dialogEl) initCartDrawer();
  renderDrawer(getCart());
  if (!dialogEl.open) {
    dialogEl.showModal();
  }
}

export function closeCartDrawer() {
  if (dialogEl && dialogEl.open) {
    dialogEl.close();
  }
}

export function initCartDrawer() {
  if (!dialogEl) {
    dialogEl = createDrawerMarkup();

    dialogEl.querySelector("[data-cart-drawer-close]")?.addEventListener("click", closeCartDrawer);

    // Backdrop click dismissal (native <dialog> fires click on dialog itself outside inner shell)
    dialogEl.addEventListener("click", (event) => {
      if (event.target === dialogEl) {
        closeCartDrawer();
      }
    });

    // Delegate quantity & remove actions inside the drawer
    dialogEl.addEventListener("click", (event) => {
      const decBtn = event.target.closest("[data-drawer-qty-dec]");
      if (decBtn) {
        const key = decBtn.dataset.drawerQtyDec;
        const line = getCart().items.find((i) => i.key === key);
        if (!line) return;
        const result = updateCartItemQuantity(key, line.quantity - 1);
        if (result.removed) {
          showNotification({
            type: "info",
            message: `${line.name} removed from your bag.`,
          });
        }
        return;
      }

      const incBtn = event.target.closest("[data-drawer-qty-inc]");
      if (incBtn) {
        const key = incBtn.dataset.drawerQtyInc;
        const line = getCart().items.find((i) => i.key === key);
        if (!line) return;
        const result = updateCartItemQuantity(key, line.quantity + 1);
        if (result.warning) {
          showNotification({ type: "warning", message: result.warning });
        }
        return;
      }

      const removeBtn = event.target.closest("[data-drawer-remove]");
      if (removeBtn) {
        const key = removeBtn.dataset.drawerRemove;
        const line = getCart().items.find((i) => i.key === key);
        removeCartItem(key);
        if (line) {
          showNotification({
            type: "info",
            message: `${line.name} removed from your bag.`,
          });
        }
      }
    });
  }

  // Bind all header/mobile cart trigger buttons
  document.querySelectorAll("[data-cart-trigger]").forEach((trigger) => {
    if (trigger.dataset.cartBound === "true") return;
    trigger.dataset.cartBound = "true";
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openCartDrawer();
    });
  });

  const initialCart = getCart();
  syncCartBadges(initialCart);
  renderDrawer(initialCart);

  if (!window.__dialecticCartDrawerListening) {
    window.__dialecticCartDrawerListening = true;
    window.addEventListener(CART_UPDATED_EVENT, (event) => {
      const cart = event.detail?.cart || getCart();
      syncCartBadges(cart);
      renderDrawer(cart);
    });
  }
}
