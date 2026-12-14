/**
 * Dialectic Coffee & Roastery — Interactive Menu Renderer & Filter
 * Reads directly from ./menu-data.js so menu updates never require editing HTML.
 * Syncs selected category with URL query string (?category=...) and announces counts.
 */

import { MENU_CATEGORIES, MENU_ITEMS, formatIDR } from "./menu-data.js";

function initMenuPage() {
  const tabList = document.querySelector("[data-menu-tabs]");
  const container = document.querySelector("[data-menu-container]");
  const statusEl = document.querySelector("[data-menu-status]");
  const searchInput = document.querySelector("[data-menu-search]");
  const clearBtn = document.querySelector("[data-menu-clear]");

  if (!tabList || !container) return;

  const validIds = new Set(MENU_CATEGORIES.map((c) => c.id));
  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get("category");

  let activeCategory = validIds.has(initialCategory) ? initialCategory : "all";
  let searchQuery = "";

  const updateUrl = () => {
    const nextUrl = new URL(window.location.href);
    if (activeCategory === "all") nextUrl.searchParams.delete("category");
    else nextUrl.searchParams.set("category", activeCategory);
    window.history.replaceState({}, "", nextUrl);
  };

  const renderTabs = () => {
    tabList.textContent = "";
    MENU_CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "segmented-tab";
      btn.setAttribute("role", "tab");
      btn.id = `menu-tab-${cat.id}`;
      btn.dataset.category = cat.id;
      const isSelected = cat.id === activeCategory;
      btn.setAttribute("aria-selected", String(isSelected));
      btn.setAttribute("tabindex", isSelected ? "0" : "-1");
      btn.textContent = cat.label;

      btn.addEventListener("click", () => {
        activeCategory = cat.id;
        syncTabSelection();
        updateUrl();
        renderItems();
      });

      btn.addEventListener("keydown", (event) => {
        const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
        const idx = tabs.indexOf(btn);
        let next = null;
        if (event.key === "ArrowRight") next = (idx + 1) % tabs.length;
        else if (event.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;

        if (next !== null) {
          event.preventDefault();
          const target = tabs[next];
          activeCategory = target.dataset.category;
          syncTabSelection();
          updateUrl();
          renderItems();
          target.focus();
        }
      });

      tabList.appendChild(btn);
    });
  };

  const syncTabSelection = () => {
    tabList.querySelectorAll('[role="tab"]').forEach((tab) => {
      const selected = tab.dataset.category === activeCategory;
      tab.setAttribute("aria-selected", String(selected));
      tab.setAttribute("tabindex", selected ? "0" : "-1");
    });
  };

  const buildRow = (item) => {
    const article = document.createElement("article");
    article.className = "menu-row";

    const main = document.createElement("div");
    main.className = "menu-row__main";

    const title = document.createElement("h3");
    title.className = "item-heading";
    title.textContent = item.name;
    main.appendChild(title);

    if (item.description) {
      const desc = document.createElement("p");
      desc.className = "menu-row__desc";
      desc.textContent = item.description;
      main.appendChild(desc);
    }

    if (item.serve) {
      const serve = document.createElement("p");
      serve.className = "menu-row__serve tabular";
      serve.textContent = item.serve;
      main.appendChild(serve);
    }

    const price = document.createElement("span");
    price.className = "menu-row__price";
    price.textContent =
      typeof item.price === "number"
        ? formatIDR(item.price, item.indicative)
        : item.priceLabel || "Ask barista";

    article.appendChild(main);
    article.appendChild(price);
    return article;
  };

  const renderItems = () => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = MENU_ITEMS.filter((item) => {
      const matchesCat = activeCategory === "all" || item.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.serve && item.serve.toLowerCase().includes(q))
      );
    });

    container.textContent = "";

    if (statusEl) {
      const catObj = MENU_CATEGORIES.find((c) => c.id === activeCategory);
      const label = catObj ? catObj.label : "All Offerings";
      statusEl.textContent = `Showing ${filtered.length} item${filtered.length === 1 ? "" : "s"} in ${label}`;
    }

    if (clearBtn) {
      clearBtn.hidden = !q;
    }

    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "menu-empty";

      const heading = document.createElement("h2");
      heading.className = "section-heading";
      heading.textContent = "No matching menu items";

      const msg = document.createElement("p");
      msg.className = "prose";
      msg.textContent =
        "Try clearing your search term or switching back to All Offerings to browse every drink, bean, and bite.";

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn btn--primary";
      resetBtn.textContent = "Show all menu items";
      resetBtn.addEventListener("click", () => {
        activeCategory = "all";
        searchQuery = "";
        if (searchInput) searchInput.value = "";
        syncTabSelection();
        updateUrl();
        renderItems();
      });

      empty.appendChild(heading);
      empty.appendChild(msg);
      empty.appendChild(resetBtn);
      container.appendChild(empty);
      return;
    }

    const groupsToRender =
      activeCategory === "all"
        ? MENU_CATEGORIES.filter((c) => c.id !== "all")
        : MENU_CATEGORIES.filter((c) => c.id === activeCategory);

    groupsToRender.forEach((group) => {
      const itemsInGroup = filtered.filter((item) => item.category === group.id);
      if (!itemsInGroup.length) return;

      const section = document.createElement("section");
      section.className = "menu-group";
      section.setAttribute("aria-labelledby", `group-${group.id}`);

      const header = document.createElement("div");
      header.className = "menu-group__header";

      const h2 = document.createElement("h2");
      h2.id = `group-${group.id}`;
      h2.className = "section-heading";
      h2.textContent = group.label;

      const count = document.createElement("span");
      count.className = "menu-group__count";
      count.textContent = `${itemsInGroup.length} item${itemsInGroup.length === 1 ? "" : "s"}`;

      header.appendChild(h2);
      header.appendChild(count);

      const ledger = document.createElement("div");
      ledger.className = "menu-ledger";
      itemsInGroup.forEach((item) => ledger.appendChild(buildRow(item)));

      section.appendChild(header);
      section.appendChild(ledger);
      container.appendChild(section);
    });
  };

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      renderItems();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      searchQuery = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      renderItems();
    });
  }

  renderTabs();
  renderItems();
}

document.addEventListener("DOMContentLoaded", initMenuPage);
