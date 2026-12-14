# Dialectic Coffee & Roastery — Website & E-Commerce Prototype

A presentation-ready, multi-page specialty coffee brand website and frontend-only e-commerce prototype built exclusively with **HTML5, CSS3, and Vanilla JavaScript (ES6+)** for **Dialectic Coffee & Roastery** in Malang, East Java.

Zero frontend frameworks, zero backend dependencies, zero database services, and zero real payment gateways.

---

## Project Structure

```text
Dialectic Coffee/
├── index.html                        # Editorial Homepage (Hero, Intro, Experience, Roastery, Menu, Story, Visit, IG, Footer)
├── pages/
│   ├── shop.html                     # Online Store (Category tabs, Search, Sort, Stock badges, Quick Add / Select Options)
│   ├── product.html                  # Product Detail & Variations (Gallery, Size/Grind/Ice radios, live SKU/Price/Stock)
│   ├── cart.html                     # Dedicated Shopping Bag (Qty stepper + direct input, Stock caps, Clear Cart, Coupons)
│   ├── checkout.html                 # Checkout & Simulated Payments (Customer, Billing, Store Pickup vs Delivery, 4 Demo Payments)
│   ├── order-confirmation.html       # Persistent Demo Order Receipt, Print Summary & Recent Demo Orders History
│   ├── story.html                    # Editorial Brand Story & Unified Café + Roastery Identity
│   ├── coffee.html                   # Coffee & Roastery (Verified Malang & Nusantara Origins, 200g Pouches, Brew Methods)
│   ├── menu.html                     # Interactive Café Menu (Search + Category Tabs driven by js/menu-data.js)
│   └── locations.html                # Visit Us (Rest Area Karangploso, Kampus Widyagama Lt. 2, GoFood & Direct Contact)
├── assets/
│   ├── icons/
│   │   └── dialectic-crest.svg       # Custom SVG crest inspired by Dialectic's obsidian-and-gold circular mark
│   └── images/                       # 8 locally optimized WebP editorial concept photos (1-to-1 replacement-ready)
├── css/
│   ├── reset.css                     # Modern CSS reset, [hidden] protection, WCAG focus scroll margins & mobile baseline
│   ├── variables.css                 # Two-tier Obsidian, Gallery Stone, Burnished Gold & WCAG AA semantic status tokens
│   ├── global.css                    # 3-size body scale, logical containers, media frames, progressive reveals
│   ├── components.css                # Header, Cart Trigger + Badge, native <dialog> Cart Drawer, Toasts, Steppers, Footer
│   ├── responsive.css                # Content-driven responsive breakpoints (360px, 768px, 1024px, 1440px+)
│   └── pages/
│       ├── home.css
│       ├── story.css
│       ├── coffee.css
│       ├── menu.css
│       ├── locations.css
│       ├── shop.css
│       ├── product.css
│       ├── cart.css
│       ├── checkout.css
│       └── order-confirmation.css    # Includes clean @media print invoice stylesheet
├── js/
│   ├── config.js                     # DEMO_MODE, IDR formatting, tax, pickup/delivery rules, coupons, payment config
│   ├── products.js                   # Single-source hardcoded product catalog (14 products, variations, stock, pricing helpers)
│   ├── cart.js                       # Cart & coupon state engine, LocalStorage validation/recovery, cross-tab sync
│   ├── cart-drawer.js                # Global native <dialog> mini-cart drawer & header badge sync across all 10 pages
│   ├── notifications.js              # Accessible toast notification queue with polite live-region announcements
│   ├── shop.js                       # Shop page category filter, live search, sorting & quick-add controller
│   ├── product-detail.js             # Variation selector, live SKU/price/stock matrix, unavailable combo validation
│   ├── cart-page.js                  # Dedicated cart line controls, stock clamping, clear confirmation & coupon UI
│   ├── checkout.js                   # Accessible form validation, sessionStorage draft persistence, fulfillment & summary sync
│   ├── payment.js                    # Simulated payment renderer (QRIS, Bank Transfer, E-Wallet, Cash on Pickup) & 5-state machine
│   ├── orders.js                     # Sequential daily demo Order ID generator (DIA-YYYYMMDD-XXXX) & LocalStorage history
│   ├── order-confirmation.js         # Order confirmation viewer, print trigger & recent demo orders browser
│   ├── main.js                       # Shared entrypoint (navigation, animations, tabs, cart drawer, DEMO_MODE toggle)
│   ├── navigation.js                 # Scroll-aware overlay header & focus-trapped mobile drawer with inert lifecycle
│   ├── animations.js                 # Progressive IntersectionObserver reveals & Back-to-Top (honors reduced motion)
│   ├── menu-data.js                  # Editable café menu catalog for pages/menu.html
│   └── menu.js                       # Interactive café menu search & tab filter
├── screenshots/                      # Verified desktop (1440px), tablet (768px) & mobile (390px) captures
├── CONTENT-SOURCES.md                # Business research log, source URLs, verification status & owner checklist
└── README.md
```

---

## Local Preview Instructions

Because the site uses native ES Modules (`<script type="module">`), serve it over a local HTTP server rather than opening `file://` directly:

### Option 1 — Python (No Dependencies)
```powershell
cd "f:\Project Dewe\Dialectic Coffee"
python -m http.server 8080
```
Open `http://localhost:8080/` (or `http://localhost:8080/pages/shop.html` for the online store).

### Option 2 — Node (`npx serve`)
```powershell
cd "f:\Project Dewe\Dialectic Coffee"
npx serve -l 8080 .
```

---

## E-Commerce Features & Demo Configuration

### Demo Mode (`DEMO_MODE = true`)
Controlled centrally in `js/config.js`:
- Toggle `export const DEMO_MODE = false;` before production handoff to hide demonstration banners and coupon hint chips.
- All product data, variations, prices, and stock values live in `js/products.js` as one editable JavaScript catalog.
- Verified Malang origins and GoFood 200g / bar baseline prices are used wherever documented; multi-size weights (`100g`, `500g`, `Large`), grind matrices, promotional discounts, inventory counts, and sample gear are clearly labeled as editable demo fixtures.

### Hardcoded Demo Coupons (`js/config.js`)
| Code | Rule | Condition |
| :--- | :--- | :--- |
| `DIA10` | `10%` off subtotal | No minimum subtotal |
| `COFFEE15` | `15%` off subtotal | Minimum subtotal `Rp 75.000` |
| `WELCOME` | `Rp 10.000` fixed discount | Minimum subtotal `Rp 40.000` |

Coupons cannot be stacked and cannot be applied twice.

### Persistence & Storage Keys
- **`localStorage` (`dialectic_cart_v1`):** Persists cart lines, selected variations, quantities, and active coupon across page reloads, navigation, and tab reopening, with automatic corruption recovery and stock clamping.
- **`localStorage` (`dialectic_orders_v1`):** Stores up to 25 recent demonstration orders (`DIA-YYYYMMDD-XXXX`) so confirmation receipts persist on refresh.
- **`sessionStorage` (`dialectic_checkout_draft_v1`):** Preserves checkout form inputs if validation fails or the customer edits their cart mid-checkout.

### Important Prototype Limitations
- **No real payment processing:** QRIS Demo (`DEMO / NOT VALID FOR PAYMENT`), Bank Transfer Demo (`Bank Nusantara Demo 0000-1234-5678-90`), E-Wallet Demo, and Cash on Pickup are strictly frontend simulations supporting `Pending Payment`, `Processing`, `Payment Successful`, `Payment Failed`, and `Payment Cancelled` states.
- **No backend / POS integration:** Demo orders are saved only in the visitor's browser `localStorage` and are **not** transmitted to Dialectic Coffee & Roastery's kitchen, roastery, or any courier service.
- **Replacing Concept Assets & Confirming Business Details:** Review `CONTENT-SOURCES.md` for the 1-to-1 photo replacement brief and the 7-item business-owner verification checklist before production launch.
