/**
 * Dialectic Coffee & Roastery — Navigation & Mobile Drawer
 * Handles header scroll state, focus-managed mobile drawer, and Escape dismiss.
 */

export function initNavigation() {
  const header = document.querySelector(".site-header");
  const toggleBtn = document.querySelector("[data-nav-toggle]");
  const drawer = document.querySelector("[data-nav-drawer]");
  const closeBtn = document.querySelector("[data-nav-close]");
  const backdrop = document.querySelector("[data-drawer-backdrop]");

  // 1. Header scroll surface separation (for overlay hero header)
  if (header && header.dataset.headerMode === "overlay") {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // 2. Mobile drawer with keyboard focus trap & restoration
  if (!toggleBtn || !drawer || !backdrop) return;

  const focusableSelector =
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let lastFocused = null;

  const openDrawer = () => {
    lastFocused = document.activeElement;
    drawer.removeAttribute("inert");
    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    toggleBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";

    const firstFocusable = drawer.querySelector(focusableSelector);
    if (firstFocusable) {
      requestAnimationFrame(() => firstFocusable.focus());
    }
  };

  const closeDrawer = () => {
    if (!drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("inert", "");
    toggleBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";

    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = drawer.classList.contains("is-open");
    if (isOpen) closeDrawer();
    else openDrawer();
  });

  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeDrawer);
  });

  document.addEventListener("keydown", (event) => {
    if (!drawer.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeDrawer();
      return;
    }

    if (event.key === "Tab") {
      const focusables = Array.from(drawer.querySelectorAll(focusableSelector));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Close drawer automatically if viewport widens to desktop
  const desktopMq = window.matchMedia("(min-width: 1024px)");
  desktopMq.addEventListener("change", (e) => {
    if (e.matches) closeDrawer();
  });
}
