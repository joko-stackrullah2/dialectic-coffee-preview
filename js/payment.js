/**
 * Dialectic Coffee & Roastery — Simulated Payment Engine (Frontend Demo Only)
 *
 * Renders illustrative payment panels (QRIS Demo, Bank Transfer Demo,
 * E-Wallet Demo, Cash on Pickup) and drives the controlled 5-state simulation
 * workflow: pending -> processing -> paid | failed | cancelled.
 *
 * Zero real payment gateways, zero real QR codes, zero real banking details.
 */

import { STORE_CONFIG, formatIDR } from "./config.js";
import { showNotification } from "./notifications.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Render an illustrative geometric pattern clearly stamped as DEMO — NEVER a scannable payment QR.
 */
function buildMockQrisSvg() {
  return `
    <svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Illustrative demo QR placeholder not valid for payment">
      <rect width="120" height="120" fill="#FFFFFF"/>
      <rect x="8" y="8" width="28" height="28" fill="none" stroke="#11100F" stroke-width="5"/>
      <rect x="16" y="16" width="12" height="12" fill="#11100F"/>
      <rect x="84" y="8" width="28" height="28" fill="none" stroke="#11100F" stroke-width="5"/>
      <rect x="92" y="16" width="12" height="12" fill="#11100F"/>
      <rect x="8" y="84" width="28" height="28" fill="none" stroke="#11100F" stroke-width="5"/>
      <rect x="16" y="92" width="12" height="12" fill="#11100F"/>
      <rect x="46" y="12" width="8" height="8" fill="#11100F"/>
      <rect x="62" y="12" width="10" height="10" fill="#11100F"/>
      <rect x="46" y="28" width="12" height="8" fill="#11100F"/>
      <rect x="66" y="30" width="8" height="12" fill="#11100F"/>
      <rect x="14" y="48" width="10" height="10" fill="#11100F"/>
      <rect x="30" y="54" width="10" height="10" fill="#11100F"/>
      <rect x="84" y="48" width="12" height="10" fill="#11100F"/>
      <rect x="102" y="56" width="10" height="10" fill="#11100F"/>
      <rect x="48" y="86" width="10" height="10" fill="#11100F"/>
      <rect x="66" y="84" width="10" height="12" fill="#11100F"/>
      <rect x="84" y="84" width="10" height="10" fill="#11100F"/>
      <rect x="100" y="96" width="12" height="12" fill="#11100F"/>
      <rect x="52" y="102" width="24" height="8" fill="#11100F"/>
      <rect x="28" y="44" width="64" height="32" fill="#11100F" rx="2"/>
      <text x="60" y="64" text-anchor="middle" fill="#D6AB5C" font-family="sans-serif" font-size="13" font-weight="700">DEMO</text>
    </svg>
  `;
}

export function getPaymentMethodMeta(methodId) {
  return (
    STORE_CONFIG.paymentMethods.find((m) => m.id === methodId) ||
    STORE_CONFIG.paymentMethods[0]
  );
}

/**
 * Render method-specific preview instructions inside checkout before or during payment simulation.
 */
export function renderPaymentMethodDetails(containerEl, { methodId, total, selectedWallet, onWalletChange }) {
  if (!containerEl) return;
  const method = getPaymentMethodMeta(methodId);

  if (method.id === "qris_demo") {
    containerEl.innerHTML = `
      <div class="payment-preview-box">
        <span class="payment-demo-stamp">DEMO / NOT VALID FOR PAYMENT</span>
        <div class="qris-mock">
          <div class="qris-mock__graphic">
            ${buildMockQrisSvg()}
            <span class="qris-mock__caption">SIMULATION ONLY</span>
          </div>
          <div>
            <p class="item-heading">${escapeHtml(method.merchantName)}</p>
            <p class="meta-text tabular">Ref: ${escapeHtml(method.nmid)}</p>
            <p class="meta-text" style="margin-block-start: var(--space-2);">
              Simulated QRIS amount: <strong class="tabular">${formatIDR(total)}</strong>. This graphic is a non-scannable demonstration visual and is not connected to any payment gateway.
            </p>
          </div>
        </div>
      </div>
    `;
    const pWithStyle = containerEl.querySelector("p[style]");
    if (pWithStyle) pWithStyle.removeAttribute("style");
    return;
  }

  if (method.id === "bank_transfer_demo") {
    containerEl.innerHTML = `
      <div class="payment-preview-box">
        <span class="payment-demo-stamp">FICTIONAL DEMO ACCOUNT · DO NOT TRANSFER REAL FUNDS</span>
        <div class="bank-account-card">
          <p class="meta-text">${escapeHtml(method.bankName)}</p>
          <div class="bank-account-card__num">
            <span class="tabular">${escapeHtml(method.accountNumber)}</span>
            <button class="btn btn--outline" type="button" data-copy-demo-acct>Copy Demo Number</button>
          </div>
          <p class="meta-text">Account Name: <strong>${escapeHtml(method.accountHolder)}</strong></p>
          <p class="meta-text tabular">Exact simulated transfer total: <strong>${formatIDR(total)}</strong></p>
        </div>
        <p class="meta-text">
          Instructions: Click "Place Order &amp; Proceed to Payment" below to enter the interactive simulation stage where you can demonstrate Pending, Processing, Successful, Failed, or Cancelled states.
        </p>
      </div>
    `;

    containerEl.querySelector("[data-copy-demo-acct]")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(method.accountNumber);
        showNotification({
          type: "info",
          message: `Copied fictional demo account ${method.accountNumber}.`,
        });
      } catch {
        showNotification({
          type: "info",
          message: `Fictional demo account: ${method.accountNumber}`,
        });
      }
    });
    return;
  }

  if (method.id === "ewallet_demo") {
    const activeWallet = selectedWallet || method.providers[0];
    containerEl.innerHTML = `
      <div class="payment-preview-box">
        <span class="payment-demo-stamp">ILLUSTRATIVE E-WALLET DEMO · NO EXTERNAL REDIRECT</span>
        <p class="meta-text">Choose an illustrative wallet provider for this demonstration:</p>
        <div class="ewallet-options" role="group" aria-label="Demo e-wallet providers">
          ${method.providers
            .map(
              (provider) => `
                <button
                  class="ewallet-chip"
                  type="button"
                  data-ewallet-choice="${escapeHtml(provider)}"
                  aria-pressed="${String(provider === activeWallet)}"
                >
                  ${escapeHtml(provider)}
                </button>
              `
            )
            .join("")}
        </div>
        <p class="meta-text tabular">
          Selected wallet: <strong>${escapeHtml(activeWallet)}</strong> · Simulated charge: <strong>${formatIDR(total)}</strong>. No external app or financial credential is requested.
        </p>
      </div>
    `;

    containerEl.querySelectorAll("[data-ewallet-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof onWalletChange === "function") {
          onWalletChange(btn.dataset.ewalletChoice);
        }
      });
    });
    return;
  }

  // Cash on Pickup
  containerEl.innerHTML = `
    <div class="payment-preview-box">
      <span class="payment-demo-stamp">STORE PICKUP DEMO · PAY AT COUNTER</span>
      <p class="meta-text">
        Pay <strong class="tabular">${formatIDR(total)}</strong> in cash directly at your selected Dialectic Malang pickup counter. Note: Google Maps lists Rest Area Karangploso as cash-only; confirm QRIS availability with the owner before launch.
      </p>
    </div>
  `;
}

export const PAYMENT_STATUS_LABELS = {
  pending: "Pending Payment",
  processing: "Processing",
  paid: "Payment Successful",
  failed: "Payment Failed",
  cancelled: "Payment Cancelled",
};

/**
 * Mount the interactive Payment Simulation Panel after checkout validation succeeds.
 */
export function mountPaymentSimulator(
  containerEl,
  {
    methodId,
    selectedWallet,
    total,
    onEditDetails,
    onPaymentSuccess,
  }
) {
  const method = getPaymentMethodMeta(methodId);
  let state = "pending";
  let timerId = null;

  function renderStage() {
    const isCash = method.id === "cash_on_pickup";
    const statusLabel = PAYMENT_STATUS_LABELS[state] || "Pending Payment";

    let statusTone = "warning";
    if (state === "processing") statusTone = "info";
    else if (state === "paid") statusTone = "success";
    else if (state === "failed" || state === "cancelled") statusTone = "danger";

    let statusMessage = "";
    if (state === "pending") {
      statusMessage = isCash
        ? `Ready to confirm Cash on Pickup (${formatIDR(total)}). Choose an outcome below to test the demonstration flow.`
        : `Awaiting simulated ${method.label} confirmation for ${formatIDR(total)}. Use the controls below to simulate a successful, failed, or cancelled transaction.`;
    } else if (state === "processing") {
      statusMessage = `Simulating ${method.label} verification… This is a local browser demonstration (no real money is moved).`;
    } else if (state === "paid") {
      statusMessage = `Simulated payment confirmed. Generating your demonstration order summary…`;
    } else if (state === "failed") {
      statusMessage = `Simulated ${method.label} transaction failed (demo test state). Your cart and checkout form remain preserved—retry below or change your payment method.`;
    } else if (state === "cancelled") {
      statusMessage = `Simulated payment was cancelled by the user. Your cart and checkout details remain intact.`;
    }

    const busy = state === "processing" || state === "paid";

    let actionButtonsHtml = "";
    if (state === "pending") {
      actionButtonsHtml = `
        <button class="btn btn--primary" type="button" data-sim-action="success">
          ${isCash ? "Confirm Pickup Order (Demo)" : "Simulate Successful Payment"}
        </button>
        <button class="btn btn--outline" type="button" data-sim-action="fail">
          Simulate Failed Payment
        </button>
        <button class="btn btn--outline" type="button" data-sim-action="cancel">
          Cancel Payment
        </button>
        <button class="text-link" type="button" data-sim-edit>Edit Checkout Details</button>
      `;
    } else if (state === "processing") {
      actionButtonsHtml = `
        <button class="btn btn--primary" type="button" disabled>Processing Simulation…</button>
      `;
    } else if (state === "failed" || state === "cancelled") {
      actionButtonsHtml = `
        <button class="btn btn--primary" type="button" data-sim-action="retry">
          Retry Payment Simulation
        </button>
        <button class="btn btn--outline" type="button" data-sim-edit>
          Change Payment Method / Edit Details
        </button>
      `;
    }

    containerEl.innerHTML = `
      <div class="payment-stage" tabindex="-1" data-payment-stage-box>
        <div class="payment-stage__header">
          <div>
            <h2 class="payment-stage__title">Simulated Payment · ${escapeHtml(method.label)}</h2>
            <p class="meta-text tabular">Amount due (demo): <strong>${formatIDR(total)}</strong>${
              method.id === "ewallet_demo" && selectedWallet ? ` · Wallet: ${escapeHtml(selectedWallet)}` : ""
            }</p>
          </div>
          <span class="status-tag status-tag--${statusTone}" data-payment-status-badge>${escapeHtml(statusLabel)}</span>
        </div>

        <div data-stage-method-preview></div>

        <div class="payment-stage__status-box payment-stage__status-box--${state}" role="status" aria-live="polite" data-payment-status-text>
          <strong>Status: ${escapeHtml(statusLabel)}.</strong> ${escapeHtml(statusMessage)}
        </div>

        <div class="payment-stage__actions">
          ${actionButtonsHtml}
        </div>
      </div>
    `;

    const previewTarget = containerEl.querySelector("[data-stage-method-preview]");
    renderPaymentMethodDetails(previewTarget, {
      methodId: method.id,
      total,
      selectedWallet,
      onWalletChange: null,
    });

    // Disable wallet chips while actively simulating
    if (busy) {
      previewTarget.querySelectorAll("button").forEach((b) => {
        b.disabled = true;
      });
    }

    containerEl.querySelector("[data-sim-action='success']")?.addEventListener("click", () => {
      state = "processing";
      renderStage();
      clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        state = "paid";
        renderStage();
        showNotification({
          type: "success",
          title: "Payment Successful (Demo)",
          message: "Creating your demonstration order confirmation…",
        });
        window.setTimeout(() => {
          onPaymentSuccess({
            methodId: method.id,
            methodLabel:
              method.id === "ewallet_demo" && selectedWallet
                ? `${method.label} (${selectedWallet})`
                : method.label,
            status: isCash ? "Pay on Pickup (Demo Confirmed)" : "Payment Successful (Simulated)",
            statusCode: "paid",
            instructions: buildOrderPaymentInstruction(method, selectedWallet, total),
          });
        }, 350);
      }, 650);
    });

    containerEl.querySelector("[data-sim-action='fail']")?.addEventListener("click", () => {
      state = "processing";
      renderStage();
      clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        state = "failed";
        renderStage();
        showNotification({
          type: "error",
          title: "Payment Failed (Demo)",
          message: "Simulated payment declined. You can retry or switch payment methods.",
        });
      }, 550);
    });

    containerEl.querySelector("[data-sim-action='cancel']")?.addEventListener("click", () => {
      clearTimeout(timerId);
      state = "cancelled";
      renderStage();
      showNotification({
        type: "warning",
        title: "Payment Cancelled",
        message: "Simulated payment cancelled. Your cart remains saved.",
      });
    });

    containerEl.querySelector("[data-sim-action='retry']")?.addEventListener("click", () => {
      state = "pending";
      renderStage();
    });

    containerEl.querySelector("[data-sim-edit]")?.addEventListener("click", () => {
      clearTimeout(timerId);
      onEditDetails();
    });
  }

  renderStage();
  const stageBox = containerEl.querySelector("[data-payment-stage-box]");
  if (stageBox) {
    stageBox.scrollIntoView({ behavior: "auto", block: "start" });
    stageBox.focus({ preventScroll: true });
  }
}

function buildOrderPaymentInstruction(method, selectedWallet, total) {
  if (method.id === "qris_demo") {
    return `Simulated QRIS payment of ${formatIDR(total)} completed in DEMO mode (no real QRIS settlement occurred).`;
  }
  if (method.id === "bank_transfer_demo") {
    return `Simulated transfer of ${formatIDR(total)} recorded against fictional demo account ${method.bankName} ${method.accountNumber}.`;
  }
  if (method.id === "ewallet_demo") {
    return `Simulated ${selectedWallet || "DemoPay"} wallet checkout of ${formatIDR(total)} completed locally.`;
  }
  return `Demo Store Pickup order confirmed. Simulated cash amount due at counter: ${formatIDR(total)}.`;
}
