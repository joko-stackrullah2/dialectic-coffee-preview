/**
 * Dialectic Coffee & Roastery — Online Shop Listing Controller
 *
 * Powers category tabs, search, sorting, stock indicators, quick Add to Cart
 * for simple products, and Select Options navigation for variable products.
 */

import { formatIDR, resolveSitePath } from "./config.js";
import {
  PRODUCT_CATEGORIES,
  PRODUCTS,
  getCategoryLabel,
  isVariableProduct,
  getProductPriceSummary,
  getProductTotalStock,
  getStockMeta,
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

function initShopPage() {
  const tabsEl = document.querySelector("[data-shop-tabs]");
  const gridEl = document.querySelector("[data-shop-grid]");
  const searchInput = document.querySelector("[data-shop-search]");
  const clearBtn = document.querySelector("[data-shop-clear]");
  const sortSelect = document.querySelector("[data-shop-sort]");
  const statusEl = document.querySelector("[data-shop-status]");

  if (!tabsEl || !gridEl) return;

  const params = new URLSearchParams(window.location.search);
  const paramCategory = params.get("category");
  const validCatIds = new Set(PRODUCT_CATEGORIES.map((c) => c.id));

  let activeCategory = validCatIds.has(paramCategory) ? paramCategory : "all";
  let searchQuery = params.get("q") || "";
  let sortMode = "default";

  if (searchInput && searchQuery) {
    searchInput.value = searchQuery;
  }

  function renderTabs() {
    tabsEl.innerHTML = "";
    PRODUCT_CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "segmented-tab";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat.id === activeCategory));
      btn.dataset.category = cat.id;
      btn.textContent = cat.label;
      btn.addEventListener("click", () => {
        activeCategory = cat.id;
        syncUrl();
        renderTabs();
        renderProducts();
      });
      tabsEl.appendChild(btn);
    });
  }

  function syncUrl() {
    const url = new URL(window.location.href);
    if (activeCategory === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", activeCategory);

    if (!searchQuery.trim()) url.searchParams.delete("q");
    else url.searchParams.set("q", searchQuery.trim());

    window.history.replaceState({}, "", url.toString());
  }

  function getFilteredAndSorted() {
    const query = searchQuery.trim().toLowerCase();

    let list = PRODUCTS.filter((product) => {
      const catMatch = activeCategory === "all" || product.category === activeCategory;
      if (!catMatch) return false;
      if (!query) return true;

      const haystack = [
        product.name,
        product.category,
        getCategoryLabel(product.category),
        product.subtitle,
        product.description,
        product.sku,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });

    if (sortMode === "price-asc") {
      list = [...list].sort((a, b) => getProductPriceSummary(a).min - getProductPriceSummary(b).min);
    } else if (sortMode === "price-desc") {
      list = [...list].sort((a, b) => getProductPriceSummary(b).min - getProductPriceSummary(a).min);
    } else if (sortMode === "name-asc") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, "id"));
    } else if (sortMode === "featured") {
      list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }

  function renderProducts() {
    const products = getFilteredAndSorted();

    if (clearBtn) {
      clearBtn.hidden = !searchQuery.trim();
    }

    if (statusEl) {
      const activeLabel =
        PRODUCT_CATEGORIES.find((c) => c.id === activeCategory)?.label || "Semua Produk";
      statusEl.textContent = `Menampilkan ${products.length} produk di ${activeLabel}`;
    }

    if (products.length === 0) {
      gridEl.innerHTML = `
        <div class="shop-empty">
          <p class="item-heading">Produk tidak ditemukan.</p>
          <p class="prose">Coba hapus kata kunci pencarian atau kembali ke Semua Produk untuk menjelajahi seluruh katalog Dialectic.</p>
          <button class="btn btn--outline" type="button" data-shop-reset>Atur ulang filter</button>
        </div>
      `;
      gridEl.querySelector("[data-shop-reset]")?.addEventListener("click", () => {
        activeCategory = "all";
        searchQuery = "";
        sortMode = "default";
        if (searchInput) searchInput.value = "";
        if (sortSelect) sortSelect.value = "default";
        syncUrl();
        renderTabs();
        renderProducts();
      });
      return;
    }

    const fragment = document.createDocumentFragment();
    const listWrap = document.createElement("div");
    listWrap.className = "product-grid";

    products.forEach((product, idx) => {
      const variable = isVariableProduct(product);
      const priceInfo = getProductPriceSummary(product);
      const totalStock = getProductTotalStock(product);
      const stockMeta = getStockMeta(totalStock);
      const outOfStock = totalStock <= 0;
      const detailHref = `product.html?slug=${encodeURIComponent(product.slug)}`;

      const article = document.createElement("article");
      article.className = "product-card";
      article.dataset.productId = product.id;

      const priceHtml = priceInfo.hasRange
        ? `<span class="product-card__price tabular">Mulai ${formatIDR(priceInfo.min)}</span>${
            priceInfo.onSale
              ? `<span class="product-card__price-regular tabular">${formatIDR(priceInfo.regularMin)}</span>`
              : ""
          }`
        : `<span class="product-card__price tabular">${formatIDR(priceInfo.min)}</span>${
            priceInfo.onSale
              ? `<span class="product-card__price-regular tabular">${formatIDR(priceInfo.regularMin)}</span>`
              : ""
          }`;

      let actionHtml = "";
      if (outOfStock) {
        actionHtml = `
          <button class="btn btn--outline product-card__btn" type="button" disabled aria-disabled="true">
            Stok Habis
          </button>
        `;
      } else if (variable) {
        actionHtml = `
          <a class="btn btn--primary product-card__btn" href="${detailHref}">
            Pilih Varian
          </a>
        `;
      } else {
        actionHtml = `
          <button class="btn btn--primary product-card__btn" type="button" data-quick-add="${escapeHtml(product.id)}">
            Tambah ke Keranjang
          </button>
        `;
      }

      const badges = [];
      if (product.featured) {
        badges.push(`<span class="status-tag status-tag--featured">Unggulan</span>`);
      }
      if (priceInfo.onSale && !outOfStock) {
        badges.push(`<span class="status-tag status-tag--warning">Promo</span>`);
      }

      const eagerAttrs = idx < 3 ? 'decoding="sync"' : 'loading="lazy" decoding="async"';

      article.innerHTML = `
        <a class="product-card__media-link" href="${detailHref}" aria-label="Lihat ${escapeHtml(product.name)}">
          ${badges.length ? `<div class="product-card__badges">${badges.join("")}</div>` : ""}
          <div class="media-frame ratio-4-5">
            <img
              src="${resolveSitePath(product.image)}"
              alt="${escapeHtml(product.name)}"
              width="864"
              height="1152"
              ${eagerAttrs}
            >
          </div>
        </a>
        <div class="product-card__body">
          <div class="product-card__meta-row">
            <span class="product-card__category">${escapeHtml(getCategoryLabel(product.category))}</span>
            <span class="status-tag status-tag--${stockMeta.tone}">${escapeHtml(stockMeta.label)}</span>
          </div>
          <h2 class="product-card__title">
            <a href="${detailHref}">${escapeHtml(product.name)}</a>
          </h2>
          <p class="product-card__desc">${escapeHtml(product.subtitle || product.description)}</p>
          <div class="product-card__price-row">${priceHtml}</div>
          <div class="product-card__actions">${actionHtml}</div>
        </div>
      `;

      listWrap.appendChild(article);
    });

    fragment.appendChild(listWrap);
    gridEl.replaceChildren(fragment);
  }

  // Event bindings
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      syncUrl();
      renderProducts();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      searchQuery = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      syncUrl();
      renderProducts();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      sortMode = sortSelect.value;
      renderProducts();
    });
  }

  gridEl.addEventListener("click", (event) => {
    const addBtn = event.target.closest("[data-quick-add]");
    if (!addBtn) return;

    const productId = addBtn.dataset.quickAdd;
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const result = addToCart({ productId, quantity: 1 });
    if (!result.ok) {
      showNotification({ type: "error", title: "Tidak dapat menambahkan item", message: result.error });
      return;
    }

    showNotification({
      type: result.warning ? "warning" : "success",
      title: "Ditambahkan ke keranjang",
      message: result.warning || `${product.name} berhasil ditambahkan ke keranjang belanja.`,
    });
    openCartDrawer();
  });

  renderTabs();
  renderProducts();
}

document.addEventListener("DOMContentLoaded", initShopPage);
