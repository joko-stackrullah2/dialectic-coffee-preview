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
    return new Intl.DateTimeFormat("id-ID", {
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
        <h2 class="section-heading">Belum ada pesanan demo yang tersimpan.</h2>
        <p class="prose">
          Selesaikan simulasi checkout di toko online untuk menghasilkan konfirmasi pesanan demo unik yang tetap tersimpan saat browser dimuat ulang.
        </p>
        <div class="order-actions">
          <a class="btn btn--primary" href="shop.html">Jelajahi Toko Online</a>
          <a class="btn btn--outline" href="../index.html">Kembali ke Beranda</a>
        </div>
      </div>
    `;
    return;
  }

  document.title = `Pesanan ${order.orderId} | Dialectic Coffee & Roastery Malang`;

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
            <p class="order-item-row__meta tabular">SKU: ${escapeHtml(item.sku)} · Jumlah ${item.quantity} × ${formatIDR(item.unitPrice)}</p>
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
          <h2 id="recent-orders-heading" class="section-heading">Riwayat Pesanan Demo (Browser Ini)</h2>
          <p class="meta-text">Disimpan secara lokal di LocalStorage agar Anda dapat meninjau kembali struk demonstrasi sebelumnya setelah halaman dimuat ulang.</p>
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
        <p class="meta-text">Nomor Pesanan Demo</p>
        <p class="order-hero-bar__id tabular" data-order-id>${escapeHtml(order.orderId)}</p>
        <p class="meta-text tabular">Dibuat pada ${escapeHtml(formatDateTime(order.createdAt))}</p>
      </div>
      <div class="order-hero-bar__badges">
        <span class="status-tag status-tag--success" data-order-payment-status>${escapeHtml(order.payment.status)}</span>
        <span class="status-tag status-tag--warning">Pesanan Demo</span>
      </div>
    </div>

    <div class="order-notice-demo" role="note" data-demo-only>
      <strong>Khusus Pesanan Demonstrasi:</strong> Pesanan ini dibuat secara lokal di browser Anda untuk pratinjau alur e-commerce Dialectic Coffee. Pesanan ini <strong>tidak</strong> dikirimkan ke sistem kasir (POS), dapur Dialectic Coffee &amp; Roastery, maupun penyedia pembayaran nyata mana pun.
    </div>

    <div class="order-meta-grid">
      <section class="order-meta-card" aria-label="Detail pemesan">
        <h2 class="order-meta-card__title">Data Pemesan</h2>
        <p><strong>${escapeHtml(order.customer.fullName)}</strong></p>
        <p>${escapeHtml(order.customer.email)}</p>
        <p class="tabular">${escapeHtml(order.customer.phone)}</p>
        <p>Penagihan: ${escapeHtml(order.billingAddress.address)}, ${escapeHtml(order.billingAddress.city)}, ${escapeHtml(order.billingAddress.province)} ${escapeHtml(order.billingAddress.postalCode)}</p>
      </section>

      <section class="order-meta-card" aria-label="Detail pengambilan atau pengiriman">
        <h2 class="order-meta-card__title">Pengambilan / Pengiriman</h2>
        ${fulfillmentDetailsHtml}
        ${order.notes ? `<p><strong>Catatan:</strong> ${escapeHtml(order.notes)}</p>` : ""}
      </section>

      <section class="order-meta-card" aria-label="Detail pembayaran">
        <h2 class="order-meta-card__title">Pembayaran Simulasi</h2>
        <p><strong>${escapeHtml(order.payment.methodLabel)}</strong></p>
        <p>Status: <strong>${escapeHtml(order.payment.status)}</strong></p>
        <p>${escapeHtml(order.payment.instructions)}</p>
      </section>
    </div>

    <div class="order-receipt-grid">
      <section aria-labelledby="ordered-items-heading">
        <div class="order-items-head">
          <h2 id="ordered-items-heading" class="section-heading">Item yang Dipesan</h2>
          <span class="meta-text tabular">${order.items.reduce((s, i) => s + i.quantity, 0)} item</span>
        </div>
        <div>${itemsHtml}</div>
      </section>

      <aside class="order-summary-card" aria-labelledby="receipt-totals-heading">
        <h2 id="receipt-totals-heading" class="item-heading">Ringkasan Pesanan</h2>
        <div class="order-summary-row">
          <span>Subtotal</span>
          <span class="tabular">${formatIDR(order.totals.subtotal)}</span>
        </div>
        ${
          order.totals.discount > 0
            ? `
              <div class="order-summary-row order-summary-row--discount">
                <span>Diskon (${escapeHtml(order.totals.couponCode || "Kupon")})</span>
                <span class="tabular">${formatIDR(-order.totals.discount)}</span>
              </div>
            `
            : ""
        }
        <div class="order-summary-row">
          <span>${order.fulfillment.method === "pickup" ? "Biaya Ambil di Toko" : "Biaya Pengiriman Lokal (Demo)"}</span>
          <span class="tabular">${formatIDR(order.totals.shippingFee)}</span>
        </div>
        <div class="order-summary-row">
          <span>${escapeHtml(STORE_CONFIG.taxLabel)}</span>
          <span class="tabular">${formatIDR(order.totals.tax)}</span>
        </div>
        <div class="order-summary-row order-summary-row--total">
          <span>Total Akhir</span>
          <span class="tabular" data-order-total>${formatIDR(order.totals.total)}</span>
        </div>
      </aside>
    </div>

    <div class="order-actions">
      <button class="btn btn--primary" type="button" data-print-order>Cetak Ringkasan Pesanan</button>
      <a class="btn btn--outline" href="shop.html">Lanjut Belanja</a>
      <a class="btn btn--outline" href="../index.html">Kembali ke Beranda</a>
    </div>

    ${historyHtml}
  `;

  rootEl.querySelector("[data-print-order]")?.addEventListener("click", () => {
    window.print();
  });
}

document.addEventListener("DOMContentLoaded", initOrderConfirmation);
