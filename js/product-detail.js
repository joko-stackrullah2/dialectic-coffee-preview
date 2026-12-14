/**
 * Dialectic Coffee & Roastery — Product Detail & Variation Controller
 *
 * Manages gallery switching, required attribute validation, real-time variation
 * price/SKU/stock resolution, unavailable combination warnings, quantity caps,
 * and Add to Cart integration.
 */

import { formatIDR, resolveSitePath, STORE_CONFIG } from "./config.js";
import {
  PRODUCTS,
  getCategoryLabel,
  formatAttributeName,
  formatAttributeValue,
  getProductBySlug,
  getProductById,
  getVariationById,
  getVariationByAttributes,
  isVariableProduct,
  getEffectivePrice,
  getProductPriceSummary,
  getProductTotalStock,
  getStockMeta,
  formatAttributesLabel,
} from "./products.js";
import { addToCart } from "./cart.js";
import { openCartDrawer } from "./cart-drawer.js";
import { showNotification } from "./notifications.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function initProductDetail() {
  const rootEl = document.querySelector("[data-pdp-root]");
  const breadcrumbNameEl = document.querySelector("[data-pdp-crumb-name]");
  const breadcrumbCatEl = document.querySelector("[data-pdp-crumb-cat]");
  const relatedEl = document.querySelector("[data-pdp-related]");

  if (!rootEl) return;

  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const id = params.get("id");
  const variantParam = params.get("variant");

  const product =
    (slug ? getProductBySlug(slug) : null) ||
    (id ? getProductById(id) : null) ||
    PRODUCTS[0];

  document.title = `${product.name} | Dialectic Coffee & Roastery Malang`;
  if (breadcrumbNameEl) breadcrumbNameEl.textContent = product.name;
  if (breadcrumbCatEl) {
    breadcrumbCatEl.textContent = getCategoryLabel(product.category);
    breadcrumbCatEl.href = `shop.html?category=${encodeURIComponent(product.category)}`;
  }

  const variable = isVariableProduct(product);
  const attrNames = Object.keys(product.attributes || {});
  const selectedAttrs = {};

  // Hydrate initial variation only when explicitly passed via ?variant=
  if (variable && variantParam) {
    const preselected = getVariationById(product, variantParam);
    if (preselected) {
      Object.assign(selectedAttrs, preselected.attributes);
    }
  }

  let quantity = 1;
  const galleryImages =
    Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery
      : [product.image];
  let activeImageIndex = 0;

  function isOptionAvailable(attrName, optionValue) {
    if (!variable) return product.stock > 0;
    const hypothetical = { ...selectedAttrs, [attrName]: optionValue };
    return product.variations.some((variation) => {
      if (variation.stock <= 0) return false;
      return Object.entries(hypothetical).every(
        ([k, v]) => !v || variation.attributes[k] === v
      );
    });
  }

  function getSelectedVariation() {
    if (!variable) return null;
    return getVariationByAttributes(product, selectedAttrs);
  }

  function getCurrentMaxStock() {
    if (!variable) return Math.max(0, Number(product.stock) || 0);
    const matched = getSelectedVariation();
    return matched ? Math.max(0, Number(matched.stock) || 0) : 0;
  }

  function renderInitialShell() {
    const thumbsHtml =
      galleryImages.length > 1
        ? `
          <div class="pdp-thumbs" role="group" aria-label="Galeri foto produk">
            ${galleryImages
              .map(
                (img, idx) => `
                  <button
                    class="pdp-thumb"
                    type="button"
                    data-pdp-thumb="${idx}"
                    aria-pressed="${idx === 0 ? "true" : "false"}"
                    aria-label="Lihat foto produk ${idx + 1}"
                  >
                    <img src="${resolveSitePath(img)}" alt="" width="88" height="88" loading="lazy">
                  </button>
                `
              )
              .join("")}
          </div>
        `
        : "";

    const variationGroupsHtml = variable
      ? attrNames
          .map((attrName) => {
            const safeGroup = attrName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            const options = product.attributes[attrName] || [];
            const attrLabel = formatAttributeName(attrName);
            return `
              <fieldset class="attr-group" data-attr-group="${escapeHtml(attrName)}">
                <div class="attr-group__header">
                  <legend class="attr-group__legend">${escapeHtml(attrLabel)} <span aria-hidden="true">*</span></legend>
                  <span class="attr-group__selected" data-attr-selected="${escapeHtml(attrName)}">Pilih ${escapeHtml(attrLabel)}</span>
                </div>
                <div class="attr-options">
                  ${options
                    .map((val, optIdx) => {
                      const inputId = `attr-${safeGroup}-${optIdx}`;
                      const checked = selectedAttrs[attrName] === val ? "checked" : "";
                      return `
                        <div class="attr-option">
                          <input
                            class="attr-option__input"
                            type="radio"
                            name="attr_${escapeHtml(safeGroup)}"
                            id="${inputId}"
                            value="${escapeHtml(val)}"
                            data-attr-name="${escapeHtml(attrName)}"
                            ${checked}
                          >
                          <label class="attr-option__label" for="${inputId}" data-attr-label="${escapeHtml(attrName)}::${escapeHtml(val)}">
                            ${escapeHtml(formatAttributeValue(val))}
                          </label>
                        </div>
                      `;
                    })
                    .join("")}
                </div>
              </fieldset>
            `;
          })
          .join("")
      : "";

    rootEl.innerHTML = `
      <div class="pdp-grid">
        <div class="pdp-gallery">
          <div class="media-frame ratio-4-5">
            <img
              data-pdp-main-img
              src="${resolveSitePath(galleryImages[0])}"
              alt="${escapeHtml(product.name)}"
              width="864"
              height="1152"
              fetchpriority="high"
              decoding="sync"
            >
          </div>
          ${thumbsHtml}
        </div>

        <div class="pdp-details">
          <div class="pdp-kicker-row">
            <span class="pdp-category">${escapeHtml(getCategoryLabel(product.category))}</span>
            <span class="status-tag" data-pdp-stock-badge>Memeriksa stok</span>
          </div>

          <div>
            <h1 class="pdp-title">${escapeHtml(product.name)}</h1>
            ${product.subtitle ? `<p class="meta-text pdp-subtitle">${escapeHtml(product.subtitle)}</p>` : ""}
          </div>

          <div class="pdp-price-block" data-pdp-price-block aria-live="polite"></div>

          <p class="prose">${escapeHtml(product.description)}</p>

          <div class="pdp-meta-strip tabular">
            <span>SKU: <strong data-pdp-sku>${escapeHtml(product.sku)}</strong></span>
            <span>Ketersediaan: <strong data-pdp-stock-text>—</strong></span>
          </div>

          <form class="pdp-form" data-pdp-form novalidate>
            ${variationGroupsHtml}

            ${
              variable
                ? `
                  <button class="pdp-clear-selection" type="button" data-pdp-clear hidden>Hapus pilihan varian</button>
                  <div class="pdp-variation-feedback" data-pdp-feedback role="status" aria-live="polite"></div>
                `
                : `<div class="pdp-variation-feedback" data-pdp-feedback role="status" aria-live="polite" hidden></div>`
            }

            <div class="pdp-purchase-row">
              <div class="qty-stepper" role="group" aria-label="Jumlah produk">
                <button class="qty-stepper__btn" type="button" data-pdp-qty-dec aria-label="Kurangi jumlah">−</button>
                <label class="visually-hidden" for="pdp-qty-input">Jumlah</label>
                <input
                  id="pdp-qty-input"
                  class="qty-stepper__input tabular"
                  type="text"
                  inputmode="numeric"
                  pattern="[0-9]*"
                  value="1"
                  data-pdp-qty-input
                  aria-label="Jumlah"
                >
                <button class="qty-stepper__btn" type="button" data-pdp-qty-inc aria-label="Tambah jumlah">+</button>
              </div>

              <button class="btn btn--primary pdp-add-btn" type="submit" data-pdp-add-btn>
                Tambah ke Keranjang
              </button>
            </div>
          </form>

          ${
            STORE_CONFIG.demoMode && product.dataNote
              ? `<p class="pdp-note-card" data-demo-only><strong>Catatan Katalog Demo:</strong> ${escapeHtml(product.dataNote)}</p>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function updateUIState() {
    const priceBlock = rootEl.querySelector("[data-pdp-price-block]");
    const skuEl = rootEl.querySelector("[data-pdp-sku]");
    const stockBadge = rootEl.querySelector("[data-pdp-stock-badge]");
    const stockText = rootEl.querySelector("[data-pdp-stock-text]");
    const feedbackEl = rootEl.querySelector("[data-pdp-feedback]");
    const clearBtn = rootEl.querySelector("[data-pdp-clear]");
    const addBtn = rootEl.querySelector("[data-pdp-add-btn]");
    const qtyInput = rootEl.querySelector("[data-pdp-qty-input]");
    const qtyDec = rootEl.querySelector("[data-pdp-qty-dec]");
    const qtyInc = rootEl.querySelector("[data-pdp-qty-inc]");

    let canAdd = false;
    let currentStock = 0;

    if (!variable) {
      currentStock = Math.max(0, Number(product.stock) || 0);
      const stockMeta = getStockMeta(currentStock);
      const effPrice = getEffectivePrice(product);
      const onSale = effPrice < product.basePrice;

      priceBlock.innerHTML = `
        <span class="pdp-price tabular">${formatIDR(effPrice)}</span>
        ${onSale ? `<span class="pdp-price--regular tabular">${formatIDR(product.basePrice)}</span>` : ""}
        ${onSale ? `<span class="status-tag status-tag--warning">Hemat ${formatIDR(product.basePrice - effPrice)}</span>` : ""}
      `;
      skuEl.textContent = product.sku;
      stockBadge.className = `status-tag status-tag--${stockMeta.tone}`;
      stockBadge.textContent = stockMeta.label;
      stockText.textContent = currentStock > 0 ? `${currentStock} tersedia` : "Stok habis";

      if (currentStock <= 0) {
        canAdd = false;
        addBtn.textContent = "Stok Habis";
        feedbackEl.hidden = false;
        feedbackEl.className = "pdp-variation-feedback is-error";
        feedbackEl.textContent = "Produk ini sedang habis dan belum dapat ditambahkan ke keranjang.";
      } else {
        canAdd = true;
        addBtn.textContent = `Tambah ke Keranjang · ${formatIDR(effPrice * quantity)}`;
        feedbackEl.hidden = true;
      }
    } else {
      // Update per-attribute selected text & availability indicator
      const anySelected = Object.values(selectedAttrs).some(Boolean);
      if (clearBtn) clearBtn.hidden = !anySelected;

      attrNames.forEach((attrName) => {
        const selEl = rootEl.querySelector(`[data-attr-selected="${CSS.escape(attrName)}"]`);
        if (selEl) {
          selEl.textContent = selectedAttrs[attrName]
            ? formatAttributeValue(selectedAttrs[attrName])
            : `Pilih ${formatAttributeName(attrName)}`;
        }

        (product.attributes[attrName] || []).forEach((optVal) => {
          const labelEl = rootEl.querySelector(
            `[data-attr-label="${CSS.escape(`${attrName}::${optVal}`)}"]`
          );
          if (labelEl) {
            const avail = isOptionAvailable(attrName, optVal);
            labelEl.classList.toggle("is-unavailable", !avail);
          }
        });
      });

      const missingAttrs = attrNames.filter((name) => !selectedAttrs[name]);
      const matched = getSelectedVariation();
      const totalStock = getProductTotalStock(product);

      if (missingAttrs.length > 0) {
        const summary = getProductPriceSummary(product);
        const totalMeta = getStockMeta(totalStock);

        priceBlock.innerHTML = summary.hasRange
          ? `<span class="pdp-price tabular">${formatIDR(summary.min)} – ${formatIDR(summary.max)}</span>`
          : `<span class="pdp-price tabular">${formatIDR(summary.min)}</span>`;

        skuEl.textContent = product.sku;
        stockBadge.className = `status-tag status-tag--${totalMeta.tone}`;
        stockBadge.textContent = totalMeta.label;
        stockText.textContent = "Pilih varian untuk cek stok";

        feedbackEl.className = "pdp-variation-feedback";
        feedbackEl.textContent = `Silakan pilih ${missingAttrs.map(formatAttributeName).join(" dan ")} untuk melihat harga pasti dan ketersediaan stok.`;
        canAdd = false;
        currentStock = 0;
        addBtn.textContent = "Pilih Varian Terlebih Dahulu";
      } else if (!matched || matched.stock <= 0) {
        const effPrice = matched ? getEffectivePrice(matched) : getProductPriceSummary(product).min;
        priceBlock.innerHTML = `<span class="pdp-price tabular">${formatIDR(effPrice)}</span>`;
        skuEl.textContent = matched?.sku || product.sku;
        stockBadge.className = "status-tag status-tag--danger";
        stockBadge.textContent = "Stok Habis";
        stockText.textContent = "0 tersedia";

        feedbackEl.className = "pdp-variation-feedback is-error";
        feedbackEl.textContent = `Varian ${formatAttributesLabel(selectedAttrs)} sedang habis. Silakan pilih kombinasi lain.`;
        canAdd = false;
        currentStock = 0;
        addBtn.textContent = "Kombinasi Tidak Tersedia";
      } else {
        currentStock = matched.stock;
        const stockMeta = getStockMeta(currentStock);
        const effPrice = getEffectivePrice(matched);
        const onSale = effPrice < matched.price;

        if (quantity > currentStock) quantity = currentStock;

        priceBlock.innerHTML = `
          <span class="pdp-price tabular">${formatIDR(effPrice)}</span>
          ${onSale ? `<span class="pdp-price--regular tabular">${formatIDR(matched.price)}</span>` : ""}
          ${onSale ? `<span class="status-tag status-tag--warning">Hemat ${formatIDR(matched.price - effPrice)}</span>` : ""}
        `;
        skuEl.textContent = matched.sku;
        stockBadge.className = `status-tag status-tag--${stockMeta.tone}`;
        stockBadge.textContent = stockMeta.label;
        stockText.textContent = `${currentStock} tersedia`;

        feedbackEl.className = "pdp-variation-feedback is-ready";
        feedbackEl.textContent = `Dipilih: ${formatAttributesLabel(matched.attributes)} (${currentStock} stok tersedia).`;

        canAdd = true;
        addBtn.textContent = `Tambah ke Keranjang · ${formatIDR(effPrice * quantity)}`;

        // Keep URL synchronized with selected variation
        const url = new URL(window.location.href);
        url.searchParams.set("slug", product.slug);
        url.searchParams.set("variant", matched.id);
        window.history.replaceState({}, "", url.toString());
      }
    }

    // Clamp quantity controls cleanly
    const maxCap = Math.max(1, currentStock);
    quantity = Math.max(1, Math.min(maxCap, quantity));
    qtyInput.value = String(quantity);
    qtyInput.disabled = !canAdd;
    qtyDec.disabled = !canAdd || quantity <= 1;
    qtyInc.disabled = !canAdd || quantity >= currentStock;
    addBtn.disabled = !canAdd;
  }

  function renderRelated() {
    if (!relatedEl) return;
    const pool = PRODUCTS.filter((p) => p.id !== product.id);
    const sameCategory = pool.filter((p) => p.category === product.category);
    const others = pool.filter((p) => p.category !== product.category);
    const picked = [...sameCategory, ...others].slice(0, 3);

    relatedEl.innerHTML = picked
      .map((item) => {
        const info = getProductPriceSummary(item);
        const href = `product.html?slug=${encodeURIComponent(item.slug)}`;
        return `
          <article class="related-card">
            <a href="${href}" aria-label="Lihat ${escapeHtml(item.name)}">
              <div class="media-frame ratio-4-5">
                <img src="${resolveSitePath(item.image)}" alt="${escapeHtml(item.name)}" width="864" height="1152" loading="lazy">
              </div>
            </a>
            <span class="meta-text">${escapeHtml(getCategoryLabel(item.category))}</span>
            <h3 class="related-card__title"><a href="${href}">${escapeHtml(item.name)}</a></h3>
            <p class="related-card__price tabular">${info.hasRange ? "Mulai " : ""}${formatIDR(info.min)}</p>
          </article>
        `;
      })
      .join("");
  }

  renderInitialShell();
  updateUIState();
  renderRelated();

  // Gallery thumbnail click
  rootEl.addEventListener("click", (event) => {
    const thumbBtn = event.target.closest("[data-pdp-thumb]");
    if (thumbBtn) {
      const idx = Number.parseInt(thumbBtn.dataset.pdpThumb, 10);
      if (Number.isFinite(idx) && galleryImages[idx]) {
        activeImageIndex = idx;
        const mainImg = rootEl.querySelector("[data-pdp-main-img]");
        if (mainImg) mainImg.src = resolveSitePath(galleryImages[idx]);
        rootEl.querySelectorAll("[data-pdp-thumb]").forEach((btn, i) => {
          btn.setAttribute("aria-pressed", String(i === activeImageIndex));
        });
      }
      return;
    }

    if (event.target.closest("[data-pdp-clear]")) {
      attrNames.forEach((key) => delete selectedAttrs[key]);
      rootEl.querySelectorAll(".attr-option__input").forEach((input) => {
        input.checked = false;
      });
      quantity = 1;
      const url = new URL(window.location.href);
      url.searchParams.delete("variant");
      window.history.replaceState({}, "", url.toString());
      updateUIState();
      return;
    }

    if (event.target.closest("[data-pdp-qty-dec]")) {
      if (quantity > 1) {
        quantity -= 1;
        updateUIState();
      }
      return;
    }

    if (event.target.closest("[data-pdp-qty-inc]")) {
      const maxStock = getCurrentMaxStock();
      if (quantity < maxStock) {
        quantity += 1;
        updateUIState();
      } else if (maxStock > 0) {
        showNotification({
          type: "warning",
          message: `Hanya tersisa ${maxStock} stok untuk varian ini.`,
        });
      }
    }
  });

  // Variation selection changes
  rootEl.addEventListener("change", (event) => {
    const radio = event.target.closest(".attr-option__input");
    if (!radio) return;
    selectedAttrs[radio.dataset.attrName] = radio.value;
    quantity = 1;
    updateUIState();
  });

  // Manual quantity input
  const qtyInput = rootEl.querySelector("[data-pdp-qty-input]");
  if (qtyInput) {
    qtyInput.addEventListener("change", () => {
      const maxStock = getCurrentMaxStock();
      const parsed = Number.parseInt(qtyInput.value, 10);
      if (!Number.isFinite(parsed) || parsed < 1) {
        quantity = 1;
      } else if (parsed > maxStock) {
        quantity = maxStock;
        showNotification({
          type: "warning",
          message: `Jumlah disesuaikan dengan stok tersedia (${maxStock}).`,
        });
      } else {
        quantity = parsed;
      }
      updateUIState();
    });
  }

  // Form submission (Add to Cart)
  const form = rootEl.querySelector("[data-pdp-form]");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let variationId = null;
      if (variable) {
        const missing = attrNames.filter((name) => !selectedAttrs[name]);
        if (missing.length > 0) {
          showNotification({
            type: "error",
            title: "Pilih varian wajib",
            message: `Silakan pilih ${missing.map(formatAttributeName).join(" dan ")} sebelum menambahkan ke keranjang.`,
          });
          return;
        }
        const matched = getSelectedVariation();
        if (!matched || matched.stock <= 0) {
          showNotification({
            type: "error",
            title: "Varian tidak tersedia",
            message: "Varian ini sedang habis. Silakan pilih kombinasi lainnya.",
          });
          return;
        }
        variationId = matched.id;
      }

      const result = addToCart({
        productId: product.id,
        variationId,
        quantity,
      });

      if (!result.ok) {
        showNotification({
          type: "error",
          title: "Tidak dapat menambahkan ke keranjang",
          message: result.error,
        });
        return;
      }

      const attrsSummary = variable ? ` (${formatAttributesLabel(selectedAttrs)})` : "";
      showNotification({
        type: result.warning ? "warning" : "success",
        title: "Ditambahkan ke keranjang",
        message: result.warning || `${result.addedQty} × ${product.name}${attrsSummary} berhasil ditambahkan ke keranjang belanja.`,
      });
      openCartDrawer();
    });
  }
}

document.addEventListener("DOMContentLoaded", initProductDetail);
