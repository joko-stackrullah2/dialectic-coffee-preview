/**
 * Dialectic Coffee & Roastery — Order Confirmation & Demo Order History Viewer
 *
 * Reads ?order=DIA-... from URL (or loads the most recent stored demo order),
 * displays the complete order summary and payment instructions, supports print,
 * and allows reopening past demo orders stored in LocalStorage.
 */

import { formatIDR, resolveSitePath, STORE_CONFIG } from "./config.js";
import { getOrderById, getLatestOrder, getAllOrders } from "./orders.js";
import { formatAttributesLabel } from "./products.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDateTime(isoString) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString));
  } catch {
    return isoString || "";
  }
}

function initOrderConfirmation() {
  const rootEl = document.querySelector("[data-order-root]");
  if (!rootEl) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("order");
  const allOrders = getAllOrders();
  const order = (requestedId ? getOrderById(requestedId) : null) || getLatestOrder();

  if (!order) {
    rootEl.innerHTML = `
      <div class="order-empty">
        <h2 class="section-heading">No demonstration order found yet.</h2>
        <p class="prose">
          Complete a simulated checkout in the online store to generate a unique demonstration order confirmation that persists across browser refreshes.
        </p>
        <div class="order-actions">
          <a class="btn btn--primary" href="shop.html">Explore Online Shop</a>
          <a class="btn btn--outline" href="../index.html">Back to Home</a>
        </div>
      </div>
    `;
    return;
  }

  document.title = `Order ${order.orderId} | Dialectic Coffee & Roastery`;

  const fulfillmentDetailsHtml =
    order.fulfillment.method === "pickup"
      ? `
        <p><strong>${escapeHtml(order.fulfillment.label)}</strong></p>
        <p>${escapeHtml(order.fulfillment.locationName)}</p>
        <p>${escapeHtml(order.fulfillment.locationAddress)}</p>
        <p class="tabular">${escapeHtml(order.fulfillment.locationHours)}</p>
      `
      : `
        <p><strong>${escapeHtml(order.fulfillment.label)}</strong></p>
        <p>${escapeHtml(order.fulfillment.deliveryAddress?.address || order.billingAddress.address)}</p>
        <p>${escapeHtml(order.fulfillment.deliveryAddress?.city || order.billingAddress.city)}, ${escapeHtml(order.fulfillment.deliveryAddress?.province || order.billingAddress.province)} ${escapeHtml(order.fulfillment.deliveryAddress?.postalCode || order.billingAddress.postalCode)}</p>
        <p>${escapeHtml(order.fulfillment.estimate)}</p>
      `;

  const itemsHtml = order.items
    .map((item) => {
      const attrs = formatAttributesLabel(item.attributes);
      return `
        <div class="order-item-row">
          <img class="order-item-row__img" src="${resolveSitePath(item.image)}" alt="${escapeHtml(item.name)}" width="68" height="85" loading="lazy">
          <div>
            <p class="order-item-row__name">${escapeHtml(item.name)}</p>
            ${attrs ? `<p class="order-item-row__meta">${escapeHtml(attrs)}</p>` : ""}
            <p class="order-item-row__meta tabular">SKU: ${escapeHtml(item.sku)} · Qty ${item.quantity} × ${formatIDR(item.unitPrice)}</p>
          </div>
          <span class="order-item-row__subtotal tabular">${formatIDR(item.lineSubtotal)}</span>
        </div>
      `;
    })
    .join("");

  const historyHtml =
    allOrders.length > 0
      ? `
        <section class="order-history" aria-labelledby="recent-orders-heading">
          <h2 id="recent-orders-heading" class="section-heading">Saved Demo Orders (This Browser)</h2>
          <p class="meta-text">Stored locally in LocalStorage so you can inspect any previous demonstration receipt after refreshing or reopening the tab.</p>
          <div class="order-history__list">
            ${allOrders
              .slice(0, 6)
              .map(
                (entry) => `
                  <a
                    class="order-history__item"
                    href="order-confirmation.html?order=${encodeURIComponent(entry.orderId)}"
                    ${entry.orderId === order.orderId ? 'aria-current="page"' : ""}
                  >
                    <span class="item-heading tabular">${escapeHtml(entry.orderId)}</span>
                    <span class="meta-text tabular">${escapeHtml(formatDateTime(entry.createdAt))}</span>
                    <span class="meta-text">${escapeHtml(entry.payment.methodLabel)} · <strong class="tabular">${formatIDR(entry.totals.total)}</strong></span>
                  </a>
                `
              )
              .join("")}
          </div>
        </section>
      `
      : "";

  rootEl.innerHTML = `
    <div class="order-hero-bar">
      <div>
        <p class="meta-text">Demo Order Number</p>
        <p class="order-hero-bar__id tabular" data-order-id>${escapeHtml(order.orderId)}</p>
        <p class="meta-text tabular">Placed on ${escapeHtml(formatDateTime(order.createdAt))}</p>
      </div>
      <div class="order-hero-bar__badges">
        <span class="status-tag status-tag--success" data-order-payment-status>${escapeHtml(order.payment.status)}</span>
        <span class="status-tag status-tag--warning">Demonstration Order</span>
      </div>
    </div>

    <div class="order-notice-demo" role="note" data-demo-only>
      <strong>Demonstration Order Only:</strong> This order was created locally in your browser to preview Dialectic Coffee's full e-commerce workflow. It has <strong>not</strong> been transmitted to Dialectic Coffee &amp; Roastery's live POS, kitchen, or any real payment provider.
    </div>

    <div class="order-meta-grid">
      <section class="order-meta-card" aria-label="Customer details">
        <h2 class="order-meta-card__title">Customer Details</h2>
        <p><strong>${escapeHtml(order.customer.fullName)}</strong></p>
        <p>${escapeHtml(order.customer.email)}</p>
        <p class="tabular">${escapeHtml(order.customer.phone)}</p>
        <p>Billing: ${escapeHtml(order.billingAddress.address)}, ${escapeHtml(order.billingAddress.city)}, ${escapeHtml(order.billingAddress.province)} ${escapeHtml(order.billingAddress.postalCode)}</p>
      </section>

      <section class="order-meta-card" aria-label="Fulfillment details">
        <h2 class="order-meta-card__title">Fulfillment</h2>
        ${fulfillmentDetailsHtml}
        ${order.notes ? `<p><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ""}
      </section>

      <section class="order-meta-card" aria-label="Payment details">
        <h2 class="order-meta-card__title">Simulated Payment</h2>
        <p><strong>${escapeHtml(order.payment.methodLabel)}</strong></p>
        <p>Status: <strong>${escapeHtml(order.payment.status)}</strong></p>
        <p>${escapeHtml(order.payment.instructions)}</p>
      </section>
    </div>

    <div class="order-receipt-grid">
      <section aria-labelledby="ordered-items-heading">
        <div class="order-items-head">
          <h2 id="ordered-items-heading" class="section-heading">Ordered Items</h2>
          <span class="meta-text tabular">${order.items.reduce((s, i) => s + i.quantity, 0)} items</span>
        </div>
        <div>${itemsHtml}</div>
      </section>

      <aside class="order-summary-card" aria-labelledby="receipt-totals-heading">
        <h2 id="receipt-totals-heading" class="item-heading">Order Summary</h2>
        <div class="order-summary-row">
          <span>Subtotal</span>
          <span class="tabular">${formatIDR(order.totals.subtotal)}</span>
        </div>
        ${
          order.totals.discount > 0
            ? `
              <div class="order-summary-row order-summary-row--discount">
                <span>Discount (${escapeHtml(order.totals.couponCode || "Coupon")})</span>
                <span class="tabular">${formatIDR(-order.totals.discount)}</span>
              </div>
            `
            : ""
        }
        <div class="order-summary-row">
          <span>${order.fulfillment.method === "pickup" ? "Store Pickup Fee" : "Local Delivery Fee (Demo)"}</span>
          <span class="tabular">${formatIDR(order.totals.shippingFee)}</span>
        </div>
        <div class="order-summary-row">
          <span>${escapeHtml(STORE_CONFIG.taxLabel)}</span>
          <span class="tabular">${formatIDR(order.totals.tax)}</span>
        </div>
        <div class="order-summary-row order-summary-row--total">
          <span>Final Total</span>
          <span class="tabular" data-order-total>${formatIDR(order.totals.total)}</span>
        </div>
      </aside>
    </div>

    <div class="order-actions">
      <button class="btn btn--primary" type="button" data-print-order>Print Order Summary</button>
      <a class="btn btn--outline" href="shop.html">Continue Shopping</a>
      <a class="btn btn--outline" href="../index.html">Back to Home</a>
    </div>

    ${historyHtml}
  `;

  rootEl.querySelector("[data-print-order]")?.addEventListener("click", () => {
    window.print();
  });
}

document.addEventListener("DOMContentLoaded", initOrderConfirmation);
