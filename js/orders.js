/**
 * Dialectic Coffee & Roastery — Demo Order Persistence & Lookup
 *
 * Generates sequential daily order numbers (e.g., DIA-20261214-0001) and stores
 * demonstration orders in LocalStorage so confirmations persist across refreshes.
 */

import { STORE_CONFIG } from "./config.js";

const ORDERS_STORAGE_KEY = STORE_CONFIG.storageKeys.orders;

function readOrders() {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((o) => o && typeof o.orderId === "string") : [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota exceptions
  }
}

/**
 * Generate a unique sequential demo Order ID like "DIA-20261214-0001".
 */
export function generateOrderId(date = new Date()) {
  const yyyy = String(date.getFullYear());
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const prefix = `DIA-${yyyy}${mm}${dd}-`;

  const existing = readOrders();
  let maxSeq = 0;
  for (const order of existing) {
    if (order.orderId.startsWith(prefix)) {
      const seqPart = Number.parseInt(order.orderId.slice(prefix.length), 10);
      if (Number.isFinite(seqPart) && seqPart > maxSeq) {
        maxSeq = seqPart;
      }
    }
  }

  return `${prefix}${String(maxSeq + 1).padStart(4, "0")}`;
}

export function createDemoOrder({
  customer,
  billingAddress,
  fulfillment,
  payment,
  items,
  totals,
  notes = "",
}) {
  const now = new Date();
  const orderId = generateOrderId(now);

  const order = {
    orderId,
    demoOrder: true,
    createdAt: now.toISOString(),
    customer: { ...customer },
    billingAddress: { ...billingAddress },
    fulfillment: { ...fulfillment },
    payment: { ...payment },
    items: items.map((line) => ({
      productId: line.productId,
      slug: line.slug,
      name: line.name,
      sku: line.sku,
      image: line.image,
      variationId: line.variationId,
      attributes: { ...line.attributes },
      unitPrice: line.unitPrice,
      regularPrice: line.regularPrice,
      quantity: line.quantity,
      lineSubtotal: line.lineSubtotal,
    })),
    totals: {
      subtotal: totals.subtotal,
      discount: totals.discount,
      couponCode: totals.coupon ? totals.coupon.code : null,
      couponLabel: totals.coupon ? totals.coupon.label : null,
      shippingFee: totals.shippingFee,
      taxRate: totals.taxRate,
      tax: totals.tax,
      total: totals.total,
    },
    notes: String(notes || "").trim(),
  };

  const orders = readOrders();
  orders.unshift(order);
  saveOrders(orders.slice(0, 25)); // Keep latest 25 demo orders cleanly
  return order;
}

export function getAllOrders() {
  return readOrders();
}

export function getOrderById(orderId) {
  if (!orderId) return null;
  return readOrders().find((o) => o.orderId === orderId) || null;
}

export function getLatestOrder() {
  const orders = readOrders();
  return orders.length > 0 ? orders[0] : null;
}
