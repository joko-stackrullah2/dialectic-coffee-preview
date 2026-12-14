/**
 * Dialectic Coffee & Roastery — Accessible Toast Notifications
 *
 * Non-intrusive status notifications with polite screen-reader announcement,
 * keyboard-focusable dismiss controls, and pause-on-hover/focus behavior.
 */

const MAX_TOASTS = 3;
let regionEl = null;
let liveRegionEl = null;

function ensureToastRegion() {
  if (!regionEl) {
    regionEl = document.createElement("div");
    regionEl.className = "toast-region";
    regionEl.setAttribute("role", "region");
    regionEl.setAttribute("aria-label", "Notifications");
    document.body.appendChild(regionEl);
  }

  if (!liveRegionEl) {
    liveRegionEl = document.createElement("div");
    liveRegionEl.className = "visually-hidden";
    liveRegionEl.setAttribute("aria-live", "polite");
    liveRegionEl.setAttribute("aria-atomic", "true");
    document.body.appendChild(liveRegionEl);
  }
}

function announceText(message) {
  if (typeof document.ariaNotify === "function") {
    try {
      document.ariaNotify(message);
      return;
    } catch {
      // Fall through to live region
    }
  }
  if (!liveRegionEl) return;
  liveRegionEl.textContent = "";
  requestAnimationFrame(() => {
    liveRegionEl.textContent = message;
  });
}

/**
 * Display a toast notification.
 * @param {object} options
 * @param {string} options.message - Main notification text
 * @param {string} [options.title] - Optional short heading
 * @param {"success"|"info"|"warning"|"error"} [options.type="info"]
 * @param {number} [options.duration=3600] - Auto-dismiss ms (0 disables auto-dismiss)
 */
export function showNotification({ message, title = "", type = "info", duration = 3600 } = {}) {
  if (!message) return;
  ensureToastRegion();

  // Keep toast stack compact
  while (regionEl.children.length >= MAX_TOASTS) {
    regionEl.firstElementChild?.remove();
  }

  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.setAttribute("role", "status");

  const body = document.createElement("div");
  body.className = "toast__body";

  if (title) {
    const heading = document.createElement("strong");
    heading.className = "toast__title";
    heading.textContent = title;
    body.appendChild(heading);
  }

  const text = document.createElement("p");
  text.className = "toast__message";
  text.textContent = message;
  body.appendChild(text);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "toast__close";
  closeBtn.setAttribute("aria-label", "Dismiss notification");
  closeBtn.innerHTML =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';

  toast.append(body, closeBtn);
  regionEl.appendChild(toast);

  // Trigger CSS transition on next frame
  requestAnimationFrame(() => {
    toast.classList.add("is-visible");
  });

  announceText(title ? `${title}. ${message}` : message);

  let timerId = null;
  let dismissed = false;

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(timerId);
    toast.classList.remove("is-visible");
    window.setTimeout(() => {
      toast.remove();
    }, 220);
  };

  const scheduleDismiss = () => {
    if (duration <= 0) return;
    clearTimeout(timerId);
    timerId = window.setTimeout(dismiss, duration);
  };

  closeBtn.addEventListener("click", dismiss);
  toast.addEventListener("mouseenter", () => clearTimeout(timerId));
  toast.addEventListener("mouseleave", scheduleDismiss);
  toast.addEventListener("focusin", () => clearTimeout(timerId));
  toast.addEventListener("focusout", scheduleDismiss);

  scheduleDismiss();
}
