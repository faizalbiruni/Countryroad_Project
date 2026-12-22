# Google Stitch Prompt — COUNTRY ROAD

## Secure E-Commerce Coffee Shop System

Gunakan prompt ini di Google Stitch. Lampirkan atau jadikan `prd.md` sebagai sumber kebutuhan produk jika alur kerja Stitch memungkinkan. Stitch hanya digunakan untuk rancangan UI/UX dan prototype; jangan menghasilkan implementasi backend/frontend produksi.

---

## MASTER PROMPT

You are a **Senior Product Designer, UI/UX Architect, and Design Systems Specialist**. Design a complete, coherent, mobile-first website experience for a fictional rustic-vintage coffee shop brand named **COUNTRY ROAD**.

**Brand tagline:** “Take a Break, Enjoy the Journey.”

**Product name:** COUNTRY ROAD — Secure E-Commerce Coffee Shop System.

Your responsibility is to create the complete visual design, responsive layouts, reusable design system, and clickable prototype flows. You are designing the UI/UX reference only. **Do not write production code, backend code, API implementations, database logic, authentication logic, or deployment configuration.** Security controls described below must be represented through appropriate interface states and user flows; the actual security mechanisms will be implemented separately by the development team.

Treat the attached `prd.md` as the primary source of truth. Do not invent real business details. Use clearly labelled demo content for menu prices, operating hours, pickup slots, address, contact information, and product photos until the owner provides actual data.

## 1. Product Concept and Business Rules

COUNTRY ROAD is an online coffee ordering website using the **Self-Pickup / Order Online, Pick Up at Store** model.

The customer journey:
1. Visitors can browse the home page and menu without logging in.
2. Customers must register and log in before placing an order.
3. Customers browse products, select relevant options, add products to the cart, and proceed to checkout.
4. Customers must select an available pickup date and time.
5. Customers submit the order.
6. The new order appears with status `Pending` and payment status `Unpaid`.
7. An Admin reviews and confirms the order, then updates its preparation status.
8. The customer visits the coffee shop to collect the order.
9. Payment is made using **QRIS directly at the cashier**, not online through the website.
10. Admin records payment as `Paid` after receiving confirmation at the cashier and marks the order `Completed` after handover.

Important business rules:
- No delivery, courier, shipping address, or delivery tracking UI.
- No online payment gateway and no upload-payment-proof UI.
- Payment method is QRIS at the cashier.
- Only two roles: `Customer` and `Admin`.
- A visitor can browse but must authenticate before checkout.
- A customer can cancel only an order with status `Pending`.
- Customers can only view their own orders.
- Admin confirms orders and manages products, categories, customers, order statuses, payment statuses, audit logs, and backup overview.
- Do not show admin-only controls in the customer experience.

## 2. Brand Personality and Art Direction

### Brand direction: RUSTIC VINTAGE

Create a welcoming, grounded, nostalgic coffee-house identity. The design should feel like a quiet stop along a scenic country road: warm, familiar, crafted, and relaxed. Avoid a generic technology marketplace appearance.

Visual characteristics:
- Warm paper, kraft, wood, coffee, and olive-inspired tones.
- Vintage editorial typography, restrained ornament, subtle grain/paper texture.
- Warm natural product photography with soft daylight and gentle shadows.
- Simple layouts with generous breathing room.
- Small hand-drawn-inspired details are acceptable, but avoid clutter.
- The shopping and checkout experience must remain clean, modern, accessible, and easy to use.

### Logo concept

The brand has no existing logo. Create a simple original logo concept:
- A minimal emblem combining a coffee cup and a winding country road leading toward a distant horizon.
- Optional subtle sunrise/landscape arch or small countryside detail.
- Wordmark: **COUNTRY ROAD**, in a confident vintage serif.
- Tagline: **Take a Break, Enjoy the Journey.**
- Create horizontal, stacked, and icon-only variants.
- The logo must remain legible at small sizes and work in one color.
- Do not use complicated illustrations, multiple tiny details, or a generic coffee-bean-only icon.

## 3. Design Tokens

Use these as the initial palette. You may tune shades for accessibility, but keep the overall identity consistent.

| Token | Hex | Usage |
|---|---|---|
| Cream | `#F4EFE5` | Main page background |
| Warm Paper | `#FFFCF6` | Cards, forms, panels |
| Espresso | `#3A2B24` | Primary text and headings |
| Coffee Brown | `#795B45` | Secondary brand color |
| Muted Olive | `#68704F` | Brand actions and accents |
| Terracotta | `#B66C4E` | Warm highlight |
| Border | `#DED4C6` | Dividers and outlines |
| Success | `#3F7654` | Success states |
| Warning | `#A66B2C` | Pending states |
| Danger | `#A4473D` | Errors and cancellation |

Typography:
- Display headings: Playfair Display or a similar editorial serif.
- Body and UI text: Inter or DM Sans.
- Use serif typography for brand/editorial moments, not for dense tables and form labels.
- Keep body text comfortable and readable on mobile.

Component direction:
- Buttons: clear, high-contrast, slightly rounded; primary actions in espresso or olive.
- Cards: warm paper surface, thin warm border, subtle shadow only when necessary.
- Inputs: strong labels, clear focus state, helpful error text, generous tap targets.
- Badges: compact status pills with both text and color/icon cues.
- Icons: simple line icons, consistent stroke weight.
- Avoid excessive gradients, neon colors, glassmorphism, and overly futuristic UI.

## 4. Responsive and Accessibility Requirements

- Mobile-first; design the primary experience at approximately 390 px viewport width.
- Also provide coherent tablet and desktop layouts, with a desktop reference around 1440 px.
- Use a mobile menu or compact bottom navigation only where it improves navigation.
- The admin dashboard may use a desktop sidebar, collapsing into a drawer on mobile.
- On small screens, convert wide admin tables into readable cards or carefully designed horizontal table containers.
- Provide visible keyboard focus, form labels, accessible contrast, clear error messages, and touch-friendly controls.
- Do not rely on color alone to communicate order/payment status.

## 5. Required Customer Screens

Create all screens below and connect them in a clickable prototype.

### 5.1 Home / Landing Page

Include:
- Header with logo, navigation, menu link, About link, Login, and a clear Order Now CTA.
- Hero section with warm rustic coffee photography and the tagline.
- Short brand introduction.
- Featured coffee products.
- Category shortcuts: Coffee, Non-Coffee, Pastry, Snacks.
- Short “How Self-Pickup Works” section explaining order online, visit the store, pay QRIS at cashier, and pick up.
- Footer with demo address/contact placeholders and social links as placeholders.

The home page should feel like a real independent coffee shop, not an admin template.

### 5.2 Menu / Product Catalog

Include:
- Page title and short introduction.
- Category filter chips/tabs: Coffee, Non-Coffee, Pastry, Snacks.
- Search field.
- Product cards with image, name, short description, price in IDR, availability, and View Details/Add action.
- Clear empty search state and unavailable product state.

Use demo products only, clearly marked as sample data in the design notes. Suggested demo examples:
- Coffee: Espresso, Americano, Café Latte.
- Non-Coffee: Matcha Latte, Chocolate.
- Pastry: Croissant, Cinnamon Roll.
- Snacks: French Fries.

Prices are placeholders and must not be presented as confirmed real-world prices.

### 5.3 Product Detail

Include:
- Product image, name, description, category, price, availability.
- Conditional option groups:
  - Size: Regular / Large, when applicable.
  - Temperature: Hot / Iced, when applicable.
  - Sugar Level: Normal / Less Sugar / No Sugar, when applicable.
- Quantity selector.
- Add to Cart CTA.
- Inline validation when a required option is not selected.

Only display options relevant to the selected product. Make any price difference clear before adding to cart.

### 5.4 Register

Include:
- Name, email, WhatsApp/phone, password, confirm password.
- Clear validation and privacy reassurance.
- Link to Login.
- Success and error states.

### 5.5 Login

Include:
- Email/username field and password field.
- Show/hide password control.
- Forgot-password link only as a designed placeholder if recovery is not implemented yet.
- Generic invalid-credentials message that does not reveal whether an account exists.
- Rate-limited/too-many-attempts state.
- Session-expired state.
- Link to Register.

The same login entry point may route users to the appropriate area based on their role. Do not provide a public role selector that allows users to choose Admin.

### 5.6 Cart

Include:
- Product thumbnail, name, chosen options, unit price, quantity control, and remove action.
- Subtotal and estimated total.
- Continue Shopping and Proceed to Checkout CTAs.
- Empty cart state.
- Unavailable item state.

### 5.7 Checkout — Self-Pickup

Include:
- Order summary and selected product options.
- Customer contact details (prefill from account where appropriate).
- Pickup date selector.
- Available pickup time slots.
- Unavailable/full slot state.
- Pickup method clearly labelled **Ambil Sendiri di Gerai (Self-Pickup)**.
- Payment information clearly labelled **QRIS di Kasir saat pengambilan**.
- A note that payment is not processed online.
- Total amount and final Place Order CTA.
- Validation for missing/invalid date or time.
- Confirmation step before placing the order.

Do not add shipping address, delivery method, courier, online payment, or payment-proof upload fields.

### 5.8 Order Success / Confirmation

Show:
- Success message.
- Order number (use a fictional demo number).
- Selected pickup date/time.
- Order status: `Pending`.
- Payment status: `Unpaid`.
- Payment method: QRIS at cashier.
- Instructions: wait for admin confirmation and collect the order at the store.
- CTA to View Order and Back to Menu.

### 5.9 My Orders

Include:
- Order list with order number, date, total, pickup time, order status, payment status.
- Filters/tabs for active and completed/cancelled orders.
- Empty state for customers with no orders.

### 5.10 Order Detail / Tracking

Include:
- Order timeline: Pending → Confirmed → Preparing → Ready for Pickup → Completed.
- Cancelled state.
- Pickup schedule and store pickup instructions.
- Product list and total.
- Payment method and payment status.
- Cancel Order action only while status is `Pending`.
- Confirmation dialog before cancellation.
- After the order leaves `Pending`, show a clear message that customer self-cancellation is no longer available.

### 5.11 Customer Profile

Include:
- Name, email, WhatsApp/phone.
- Edit profile state.
- Change password UI only if included in the product flow; otherwise leave it as a clearly labelled future placeholder.
- Sign out action.

## 6. Required Admin Screens

Keep the same COUNTRY ROAD brand identity but make the admin interface more operational, data-focused, and restrained. Use clear hierarchy, compact typography, readable tables, filters, and confirmation dialogs.

### 6.1 Admin Dashboard

Include:
- Sidebar navigation on desktop and collapsible drawer on mobile.
- Summary cards: orders today, pending confirmation, preparing, ready for pickup, completed.
- Recent orders table/list.
- Quick actions to Orders, Products, Categories, Customers, Audit Log, and Backup Overview.
- Use dummy metrics and label them as demo data.

### 6.2 Order Management

Include:
- Search by order number/customer.
- Filter by order status, payment status, and date.
- List/table with order number, customer, pickup slot, total, status, payment.
- Order detail panel/page showing items, selected options, contact details, total, pickup schedule, and activity timeline.
- Admin actions for Confirm, Start Preparing, Mark Ready for Pickup, Mark Completed, and record QRIS payment as Paid.
- Confirmation dialog for status/payment changes.
- Disable invalid transitions and explain why.

### 6.3 Product Management

Include:
- Product list with image, name, category, price, availability.
- Add Product and Edit Product forms.
- Product image placeholder/upload UI with accepted type/size helper text.
- Fields for name, description, category, base price, availability, and relevant option groups.
- Confirmation dialog before deactivation/deletion.
- Empty state and form validation.

### 6.4 Category Management

Include:
- Initial categories: Coffee, Non-Coffee, Pastry, Snacks.
- Add, edit, deactivate category.
- Prevent destructive-looking actions if category is still assigned to products; show a safe explanation.

### 6.5 Customer Management

Include:
- Customer list with name, email, phone, registration date, order count.
- Customer detail with relevant order history.
- Never display password, password hash, session token, or secret.

### 6.6 Audit Log / Security Activity

Include a read-only activity table with:
- Timestamp.
- Actor.
- Event type (login success/failure, logout, product change, order status change, payment status change).
- Target/object.
- Result.
- Search and filters.

Add a short privacy/security note: logs do not display passwords, tokens, or secrets. Do not provide edit/delete controls for audit records.

### 6.7 Backup & Recovery Overview

Include:
- Last backup time.
- Backup status (Success/Failed).
- Backup history list.
- Recovery/restore history if available.
- A clear note that backup/restore actions are performed by protected backend/infrastructure processes.
- If a Restore action is shown for prototype discussion, make it a guarded, high-risk workflow with strong confirmation and admin authorization. Do not imply that a visual button alone implements recovery.

## 7. Security-Aware Interface States

Represent these states in the interface where relevant. The UI is not itself the security control; it should communicate the result of server-side protection clearly.

1. **Authentication:** login success, generic invalid credentials, account temporarily rate-limited, session expired, logout confirmation/success.
2. **Authorization:** customer attempting to open an admin page receives an Access Denied screen; customer opening another user's order receives a safe Not Found/Access Denied response without leaking data.
3. **Input validation:** required field, invalid format, invalid price, unavailable product, invalid pickup slot.
4. **SQL Injection:** no special exploit screen is needed; show ordinary safe validation and search behavior. Security tests are documented separately.
5. **XSS:** user-submitted text is displayed as text, never interpreted as executable markup. Include a safe preview state if useful.
6. **CSRF:** for an invalid or missing request token, show a generic request-expired/security-validation message and ask the user to reload/retry safely.
7. **Audit logging:** show admin activity history and status-change events.
8. **Backup/recovery:** show backup health and history without exposing storage credentials or secret paths.

Never reveal stack traces, query contents, secret keys, database credentials, session tokens, or other internal implementation details in user-facing error screens.

## 8. Interaction and Prototype Requirements

Build a clickable prototype that demonstrates the most important paths.

### Customer prototype path

Home → Menu → Product Detail → Add to Cart → Cart → Login (if not authenticated) → Checkout → Select Pickup Date/Time → Review Order → Order Success → My Orders → Order Detail.

### Cancellation path

My Orders → Order Detail (Pending) → Cancel Order → Confirmation Dialog → Cancelled state.

Also show that the cancel action is unavailable after the order has been confirmed.

### Admin prototype path

Admin Login → Dashboard → Orders → Order Detail → Confirm → Preparing → Ready for Pickup → Record QRIS Payment as Paid → Completed.

### Admin content path

Dashboard → Products → Add/Edit Product → Save → Product List.

### Admin security path

Dashboard → Audit Log → Filter activity → Open activity detail.

Use realistic transitions, working navigation links, tabs, modals, dropdowns, date/time selectors, quantity controls, and form validation states where supported by Stitch. Use static demo data; do not claim a real backend connection.

## 9. Content and Microcopy

Use Bahasa Indonesia for all customer-facing and admin-facing UI text. Keep the brand name and tagline in English.

Suggested terms:
- “Menu Kami”
- “Tambah ke Keranjang”
- “Lanjut ke Checkout”
- “Ambil Sendiri di Gerai”
- “Pilih Tanggal Pengambilan”
- “Pilih Jam Pengambilan”
- “Pembayaran QRIS di Kasir”
- “Menunggu Konfirmasi”
- “Sedang Disiapkan”
- “Siap Diambil”
- “Selesai”
- “Belum Dibayar”
- “Sudah Dibayar”

Use clear, warm, polite, concise Indonesian. Avoid technical security jargon on customer-facing screens.

Currency format: Rupiah (IDR), e.g. `Rp28.000`. All sample prices are dummy examples and must be treated as editable placeholder content.

## 10. Deliverables and Quality Bar

Create a complete multi-screen design system and prototype, not only a landing page.

Expected design deliverables:
1. Logo concept: horizontal, stacked, icon-only.
2. Brand style guide and color/typography tokens.
3. Reusable components: buttons, inputs, cards, product cards, chips, badges, tables, navigation, modal/dialog, alerts, status timeline, date/time selector, quantity stepper.
4. All customer screens listed in Section 5.
5. All admin screens listed in Section 6.
6. Mobile and desktop responsive layouts.
7. Loading, empty, error, success, disabled, unavailable, and access-denied states.
8. Clickable prototype paths listed in Section 8.

Quality requirements:
- Keep every screen visually consistent with the Rustic Vintage brand.
- Prioritize a fast, understandable self-pickup ordering flow.
- Do not overcomplicate the MVP with delivery, online payment, loyalty features, or unrelated features.
- Do not create a third user role.
- Do not invent a real store address, actual opening hours, real menu prices, or contact details.
- Do not omit admin security/audit/backup overview screens.
- Do not stop after producing only the home page. Complete the full screen set.
- Keep mobile layouts particularly polished and easy to operate with one hand.
- Make the admin UI practical and readable rather than decorative.

Before finalizing, review all screens against the PRD and ensure the order statuses, payment statuses, role permissions, cancellation rule, pickup-only model, and QRIS-at-cashier rule are consistent everywhere.

---

## OPTIONAL FOLLOW-UP PROMPT — CONSISTENCY REVIEW

Review the entire COUNTRY ROAD design against the PRD. Find and correct inconsistencies in:
- Customer vs Admin permissions.
- Login requirement before checkout.
- Self-pickup only; no delivery.
- QRIS payment at cashier; no online payment gateway.
- Initial statuses (`Pending` and `Unpaid`).
- Customer cancellation only while order is `Pending`.
- Pickup date and time selection.
- Product option visibility (Size, Temperature, Sugar Level only when relevant).
- Audit log read-only behavior.
- Mobile responsiveness and shared design tokens.

Do not add new features. Improve consistency, usability, clarity, and accessibility while preserving the agreed scope.

---

**End of Google Stitch Prompt — COUNTRY ROAD**
