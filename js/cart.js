/**
 * Dialectic Coffee & Roastery — Shopping Cart & Coupon Engine
 *
 * Single source of truth for cart line items, variation-aware deduplication,
 * strict stock caps, coupon validation, integer Rupiah totals, and LocalStorage
 * persistence with corruption recovery and cross-tab sync.
 */

import { STORE_CONFIG, formatIDR } from "./config.js";
import {
  getProductById,
  getVariationById,
  isVariableProduct,
  getEffectivePrice,
} from "./products.js";

export const CART_UPDATED_EVENT = "dialectic:cart-updated";
const CART_STORAGE_KEY = STORE_CONFIG.storageKeys.cart;

function createEmptyState() {
  return {
    items: [],
    couponCode: null,
    updatedAt: new Date().toISOString(),
  };
}

export function buildLineKey(productId, variationId = null) {
  return `${productId}::${variationId || "simple"}`;
}

/**
 * Validate and re-hydrate stored cart entries against the live product catalog.
 * Drops unknown/expired/out-of-stock records and clamps quantities to live stock.
 */
function sanitizeCartState(raw) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.items)) {
    return createEmptyState();
  }

  const mergedByKey = new Map();

  for (const entry of raw.items) {
    if (!entry || typeof entry !== "object" || typeof entry.productId !== "string") continue;
    const product = getProductById(entry.productId);
    if (!product) continue;

    let variation = null;
    let variationId = null;

    if (isVariableProduct(product)) {
      if (typeof entry.variationId !== "string") continue;
      variation = getVariationById(product, entry.variationId);
      if (!variation) continue;
      variationId = variation.id;
    }

    const maxStock = variation ? Math.max(0, Number(variation.stock) || 0) : Math.max(0, Number(product.stock) || 0);
    if (maxStock <= 0) continue;

    const qty = Math.max(1, Math.min(maxStock, Math.floor(Number(entry.quantity) || 1)));
    const key = buildLineKey(product.id, variationId);

    if (mergedByKey.has(key)) {
      const existing = mergedByKey.get(key);
      existing.quantity = Math.min(maxStock, existing.quantity + qty);
    } else {
      mergedByKey.set(key, {
        key,
        productId: product.id,
        variationId,
        quantity: qty,
      });
    }
  }

  const items = Array.from(mergedByKey.values());
  let couponCode = typeof raw.couponCode === "string" ? raw.couponCode.trim().toUpperCase() : null;
  if (couponCode && !STORE_CONFIG.coupons[couponCode]) {
    couponCode = null;
  }

  if (items.length === 0) {
    couponCode = null;
  }

  return {
    items,
    couponCode,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date().toISOString(),
  };
}

function readRawCart() {
  try {
    const serialized = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!serialized) return createEmptyState();
    const parsed = JSON.parse(serialized);
    return sanitizeCartState(parsed);
  } catch {
    try {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    return createEmptyState();
  }
}

function writeCart(state, source = "local") {
  const sanitized = sanitizeCartState(state);
  sanitized.updatedAt = new Date().toISOString();
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
  window.dispatchEvent(
    new CustomEvent(CART_UPDATED_EVENT, {
      detail: { cart: hydrateCart(sanitized), source },
    })
  );
  return hydrateCart(sanitized);
}

/**
 * Hydrate raw cart entries with live catalog prices, titles, images, attributes & stock.
 */
function hydrateCart(state) {
  const lines = [];

  for (const item of state.items) {
    const product = getProductById(item.productId);
    if (!product) continue;
    const variation = item.variationId ? getVariationById(product, item.variationId) : null;
    const target = variation || product;
    const unitPrice = getEffectivePrice(target);
    const regularPrice = variation ? variation.price : product.basePrice;
    const maxStock = Math.max(0, Number(target.stock) || 0);
    const quantity = Math.max(1, Math.min(maxStock, item.quantity));

    lines.push({
      key: item.key,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      image: product.image,
      sku: variation?.sku || product.sku,
      variationId: variation ? variation.id : null,
      attributes: variation ? { ...variation.attributes } : {},
      unitPrice,
      regularPrice,
      onSale: unitPrice < regularPrice,
      quantity,
      maxStock,
      lineSubtotal: unitPrice * quantity,
    });
  }

  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.lineSubtotal, 0);

  // Verify applied coupon still satisfies minimum subtotal rule
  let appliedCoupon = null;
  if (state.couponCode && STORE_CONFIG.coupons[state.couponCode] && lines.length > 0) {
    const coupon = STORE_CONFIG.coupons[state.couponCode];
    if (subtotal >= (coupon.minSubtotal || 0)) {
      appliedCoupon = coupon;
    }
  }

  return {
    items: lines,
    itemCount,
    subtotal,
    couponCode: appliedCoupon ? appliedCoupon.code : null,
    appliedCoupon,
    updatedAt: state.updatedAt,
  };
}

export function getCart() {
  return hydrateCart(readRawCart());
}

/**
 * Add an item (or increment existing matching variation) with full stock validation.
 */
export function addToCart({ productId, variationId = null, quantity = 1 }) {
  const product = getProductById(productId);
  if (!product) {
    return { ok: false, error: "Produk tidak ditemukan di katalog." };
  }

  let variation = null;
  if (isVariableProduct(product)) {
    if (!variationId) {
      return { ok: false, error: "Silakan pilih semua opsi varian produk terlebih dahulu." };
    }
    variation = getVariationById(product, variationId);
    if (!variation) {
      return { ok: false, error: "Varian produk yang dipilih tidak tersedia." };
    }
  }

  const maxStock = variation ? Math.max(0, Number(variation.stock) || 0) : Math.max(0, Number(product.stock) || 0);
  if (maxStock <= 0) {
    return { ok: false, error: "Produk atau varian yang dipilih sedang habis." };
  }

  const requestedQty = Math.max(1, Math.floor(Number(quantity) || 1));
  const raw = readRawCart();
  const key = buildLineKey(product.id, variation ? variation.id : null);
  const existing = raw.items.find((line) => line.key === key);

  let warning = null;
  let addedQty = requestedQty;

  if (existing) {
    const availableToAdd = maxStock - existing.quantity;
    if (availableToAdd <= 0) {
      return {
        ok: false,
        error: `Batas stok maksimum tercapai (${maxStock} tersedia) untuk ${product.name}.`,
      };
    }
    if (requestedQty > availableToAdd) {
      existing.quantity = maxStock;
      addedQty = availableToAdd;
      warning = `Jumlah disesuaikan dengan stok tersedia (${maxStock}).`;
    } else {
      existing.quantity += requestedQty;
    }
  } else {
    const finalQty = Math.min(maxStock, requestedQty);
    if (requestedQty > maxStock) {
      warning = `Jumlah disesuaikan dengan stok tersedia (${maxStock}).`;
    }
    addedQty = finalQty;
    raw.items.push({
      key,
      productId: product.id,
      variationId: variation ? variation.id : null,
      quantity: finalQty,
    });
  }

  const cart = writeCart(raw, "add");
  return { ok: true, cart, key, addedQty, warning };
}

/**
 * Update quantity for a specific cart line. Passing 0 removes the item cleanly.
 */
export function updateCartItemQuantity(lineKey, nextQuantity) {
  const raw = readRawCart();
  const index = raw.items.findIndex((line) => line.key === lineKey);
  if (index === -1) {
    return { ok: false, error: "Item sudah tidak ada di keranjang Anda." };
  }

  const parsed = Math.floor(Number(nextQuantity));
  if (!Number.isFinite(parsed)) {
    return { ok: false, error: "Masukkan angka bulat yang valid." };
  }

  if (parsed <= 0) {
    raw.items.splice(index, 1);
    const cart = writeCart(raw, "remove");
    return { ok: true, removed: true, cart };
  }

  const line = raw.items[index];
  const product = getProductById(line.productId);
  const variation = line.variationId ? getVariationById(product, line.variationId) : null;
  const maxStock = variation ? Math.max(0, Number(variation.stock) || 0) : Math.max(0, Number(product?.stock) || 0);

  let clamped = false;
  let finalQty = parsed;
  if (parsed > maxStock) {
    finalQty = maxStock;
    clamped = true;
  }

  line.quantity = Math.max(1, finalQty);
  const cart = writeCart(raw, "update");
  return {
    ok: true,
    removed: false,
    clamped,
    maxStock,
    quantity: line.quantity,
    cart,
    warning: clamped ? `Stok maksimum yang tersedia adalah ${maxStock}.` : null,
  };
}

export function removeCartItem(lineKey) {
  const raw = readRawCart();
  const nextItems = raw.items.filter((line) => line.key !== lineKey);
  if (nextItems.length === raw.items.length) {
    return { ok: false, cart: hydrateCart(raw) };
  }
  raw.items = nextItems;
  if (raw.items.length === 0) {
    raw.couponCode = null;
  }
  const cart = writeCart(raw, "remove");
  return { ok: true, cart };
}

export function clearCart() {
  const cart = writeCart(createEmptyState(), "clear");
  return { ok: true, cart };
}

/**
 * Validate and apply a demo coupon code (prevents invalid codes & coupon stacking).
 */
export function applyCoupon(rawCode) {
  const code = String(rawCode || "").trim().toUpperCase();
  const current = readRawCart();
  const hydrated = hydrateCart(current);

  if (hydrated.items.length === 0) {
    return { ok: false, error: "Tambahkan produk ke keranjang sebelum memakai kode kupon." };
  }

  if (!code) {
    return { ok: false, error: "Silakan masukkan kode kupon terlebih dahulu." };
  }

  const coupon = STORE_CONFIG.coupons[code];
  if (!coupon) {
    return { ok: false, error: `Kupon "${code}" tidak dikenali. Coba DIA10, COFFEE15, atau WELCOME.` };
  }

  if (current.couponCode === code) {
    return { ok: false, error: `Kupon "${code}" sudah diterapkan di keranjang Anda.` };
  }

  if (current.couponCode && current.couponCode !== code) {
    return {
      ok: false,
      error: `Kupon "${current.couponCode}" sedang aktif. Hapus terlebih dahulu karena kupon tidak dapat digabungkan.`,
    };
  }

  if (coupon.minSubtotal && hydrated.subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      error: `Kupon "${code}" memerlukan minimal subtotal ${formatIDR(coupon.minSubtotal)}.`,
    };
  }

  current.couponCode = code;
  const cart = writeCart(current, "coupon");
  return {
    ok: true,
    coupon,
    cart,
    message: `Kupon ${code} berhasil diterapkan (${coupon.label}).`,
  };
}

export function removeCoupon() {
  const current = readRawCart();
  if (!current.couponCode) {
    return { ok: false, cart: hydrateCart(current) };
  }
  const removedCode = current.couponCode;
  current.couponCode = null;
  const cart = writeCart(current, "coupon-remove");
  return { ok: true, removedCode, cart };
}

/**
 * Compute authoritative integer IDR totals from the live cart and fulfillment choice.
 */
export function calculateCartTotals(cartInput = null, { fulfillmentMethod = "pickup" } = {}) {
  const cart = cartInput || getCart();
  const subtotal = Math.round(cart.subtotal || 0);

  let discount = 0;
  let coupon = cart.appliedCoupon || null;

  if (coupon && subtotal >= (coupon.minSubtotal || 0)) {
    if (coupon.type === "percent") {
      discount = Math.round((subtotal * coupon.value) / 100);
    } else if (coupon.type === "fixed") {
      discount = Math.min(subtotal, Math.round(coupon.value));
    }
  } else {
    coupon = null;
  }

  const discountedSubtotal = Math.max(0, subtotal - discount);

  let shippingFee = 0;
  let freeShippingApplied = false;
  const fulfillment = STORE_CONFIG.fulfillment[fulfillmentMethod];
  if (cart.items.length > 0 && fulfillment) {
    if (fulfillment.freeOver && discountedSubtotal >= fulfillment.freeOver) {
      shippingFee = 0;
      freeShippingApplied = true;
    } else {
      shippingFee = Math.round(fulfillment.fee || 0);
    }
  }

  const taxRate = Number(STORE_CONFIG.taxRate) || 0;
  const tax = taxRate > 0 ? Math.round(discountedSubtotal * taxRate) : 0;
  const total = Math.max(0, discountedSubtotal + shippingFee + tax);

  return {
    subtotal,
    discount,
    coupon,
    discountedSubtotal,
    shippingFee,
    freeShippingApplied,
    taxRate,
    tax,
    total,
  };
}

// Keep multiple open tabs synchronized automatically
window.addEventListener("storage", (event) => {
  if (event.key === CART_STORAGE_KEY) {
    window.dispatchEvent(
      new CustomEvent(CART_UPDATED_EVENT, {
        detail: { cart: getCart(), source: "storage" },
      })
    );
  }
});
