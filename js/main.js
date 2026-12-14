/**
 * Dialectic Coffee & Roastery — Core Entry Script
 * Initializes navigation, subtle scroll reveals, and accessible location tabs.
 */

import { initNavigation } from "./navigation.js";
import { initAnimations } from "./animations.js";
import { initCartDrawer } from "./cart-drawer.js";
import { STORE_CONFIG } from "./config.js";

function initTabGroups() {
  const groups = document.querySelectorAll("[data-tabs]");
  groups.forEach((group) => {
    const tabs = Array.from(group.querySelectorAll('[role="tab"]'));
    const panels = Array.from(group.querySelectorAll('[role="tabpanel"]'));
    if (!tabs.length || !panels.length) return;

    const activate = (targetTab, moveFocus = false) => {
      const targetId = targetTab.getAttribute("aria-controls");
      tabs.forEach((tab) => {
        const selected = tab === targetTab;
        tab.setAttribute("aria-selected", String(selected));
        tab.setAttribute("tabindex", selected ? "0" : "-1");
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
      if (moveFocus) targetTab.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab, false));
      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          event.preventDefault();
          activate(tabs[nextIndex], true);
        }
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initAnimations();
  initTabGroups();
  initCartDrawer();

  if (!STORE_CONFIG.demoMode) {
    document.querySelectorAll("[data-demo-only]").forEach((node) => {
      node.hidden = true;
    });
  }
});
