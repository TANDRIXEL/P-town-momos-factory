# UI/UX Polish Plan and Deferred Backend Work

## Purpose

Polish the customer-facing experience of Ptown Momos Factory while keeping backend implementation out of the current scope. This document records all known backend work for a later phase so the UI polish does not imply that unfinished services are production-ready.

## Scope and page map

Build a small multi-page site with shared navigation, footer, type, color, spacing, and button styles. Keep the current customer flow in separate pages so menu browsing does not compete with the brand story or location content.

| Page | File | Purpose |
|---|---|---|
| Home | `index.html` | Brand introduction, key trust points, featured items, and clear links to menu and location |
| Menu | `menu.html` | Full menu, preparation filters, item details, prices, and basket controls |
| Checkout | `checkout.html` | Basket review, pickup/delivery selection, contact details, and available order handoff |
| Our kitchen | `our-kitchen.html` | Short, factual story about preparation and sauces, with approved real imagery if available |
| Visit us | `visit.html` | Address, hours, map, directions, and contact options |
| Privacy | `privacy.html` | Existing privacy policy, updated only for accurate wording and shared navigation |
| Admin | `admin.html` | Existing operational interface; visual polish is blocked until real authentication protects order data |

`menu.html` is the dedicated menu page. Our kitchen and Visit us now have their own routes; Home retains its original kitchen and location sections as previews.

### Deferred: backend and integrations

No database, authentication, payment, server, deployment, or secret-management changes are part of this UI/UX phase. Existing data-dependent interfaces may be given clear loading/error states, but do not simulate a successful order or payment. The outstanding backend work is listed in full below.

## Milestone estimates

Estimates are person-hours for one frontend developer, assuming the existing static hosting setup and visual system remain in place. They include implementation and a focused responsive/accessibility review; they exclude backend work, owner review delays, new photography production, and deployment changes. Treat them as planning ranges, not commitments.

| Milestone | Scope | Estimate | Status |
|---|---|---:|---|
| M0 · Confirm facts and assets | Verify prices, hours, address, order paths, and approved brand/food imagery | 1–2 h | Pending owner confirmation; no approved dish photography in project assets |
| M1 · Shared site frame | Cross-page navigation, active states, reusable header/footer and metadata | 2–3 h | Implemented; final deployed URL/domain validation remains |
| M2 · Home and menu | Focused landing page, standalone menu, filters, basket and WhatsApp handoff | 4–6 h | Implemented; live public menu read returned HTTP 200 during audit |
| M3 · Checkout | Standalone checkout review, pickup/delivery fields and truthful handoff states | 3–5 h | Implemented as a client-side basket review and WhatsApp request; persistence and payments remain unavailable |
| M4 · Kitchen, visit, privacy | Dedicated story/location pages and accurate shared privacy surface | 2–4 h | Implemented; privacy copy now reflects current browser/WhatsApp flow |
| M5 · Responsive and accessibility pass | Keyboard, contrast, viewport, content fit, empty/error and interaction review | 3–5 h | Static review and live menu endpoint checked; deployed responsive/browser QA remains |
| **UI/UX total** | **M0–M5** | **15–25 h** | **Excludes all deferred backend inventory below** |

### Current delivery boundary

The multi-page customer site is implemented. The live Supabase menu read returned HTTP 200. Checkout stores only the basket in browser localStorage and prepares a WhatsApp request; it does not save orders or take payment. The old client-side admin and direct order-write code have been disabled, and a migration removes the known anonymous order-insert policy when applied. No approved dish photography is in the project assets, and the shop address/hours/platform listing details still need owner confirmation.

## UI/UX implementation checklist

### Phase 1 — Shared site frame

- [ ] Define and implement shared header, navigation, footer, content width, spacing, type scale, colors, buttons, form fields, and focus states.
- [x] Link the header navigation to Home, Menu, Our kitchen, and Visit us on Home, Menu, Our kitchen, and Visit us; Privacy alignment remains pending.
- [ ] Add a consistent active-page indication to navigation, with `aria-current="page"` on the current link.
- [ ] Add consistent page titles, descriptions, favicon, and social metadata appropriate to each page.
- [ ] Remove stale draft/editorial comments from public-facing HTML and confirm all visible copy is intentional.
- [ ] Confirm em dashes, ellipses, arrows, and rupee symbols render correctly as UTF-8.

**Acceptance:** Each customer page feels like one site, has working cross-page navigation, and identifies its page clearly for users and search previews.

### Phase 2 — Home page (`index.html`)

- [x] Keep the homepage focused on the shop identity, a concise value proposition, trust points, and next steps.
- [x] Replace the current in-page menu section with a preparation preview and a clear link to `menu.html`.
- [x] Keep the existing kitchen story on Home until the dedicated `our-kitchen.html` page is implemented.
- [x] Keep the existing location and directions section on Home until the dedicated `visit.html` page is implemented.
- [x] Keep one clear primary path into the menu and make other links visually secondary.
- [x] Use the existing brand artwork; omit dish photography until owner-approved Ptown photos are supplied.

**Acceptance:** A new visitor can understand what the shop offers and reach menu, ordering, or location information quickly.

### Phase 3 — Dedicated menu (`menu.html`)

- [x] Move the menu grid and category filters out of `index.html` onto this page.
- [x] Group or filter menu items by preparation style and show selected filter state clearly.
- [x] Show name, concise description, price, vegetarian/non-vegetarian indicator, and availability for each item.
- [x] Keep card layouts consistent; no suitable food photography is available in the project yet.
- [x] Add accessible add-to-basket controls with descriptive labels and visible keyboard focus.
- [x] Add menu loading, unavailable/empty, and error states without presenting fake data as live availability.
- [x] Provide a persistent basket summary and link it to the dedicated Checkout page for the WhatsApp handoff.
- [x] Keep the basket in the existing localStorage cart across the Home and Menu pages; backend persistence remains deferred.

**Acceptance:** Customers can compare menu items, filter the list, add quantities, and understand when the menu cannot be loaded.

### Phase 4 — Dedicated checkout (`checkout.html`)

- [x] Provide basket review and customer details on a standalone page; the current Home flow does not use an order dialog.
- [x] Show line items, quantity controls, subtotals, and the item total before the customer prepares a message.
- [x] Provide a clear empty-basket state with a link back to `menu.html`.
- [x] Ask the customer to choose pickup or delivery; request an address only for delivery and offer an optional pickup note.
- [x] Label all fields and associate validation feedback with the relevant inputs.
- [x] Omit online payment until Razorpay is complete and use the currently supported WhatsApp request handoff.
- [x] Build a WhatsApp message with basket and fulfillment details; state that it is a request, not a saved or confirmed order.
- [x] Show menu loading, unavailable, retry, and WhatsApp handoff states without claiming an order was saved.
- [x] Keep basket and form controls usable on narrow screens and by keyboard.

**Acceptance:** Customers can review their order, select fulfillment, enter only relevant details, and complete the currently supported handoff without confusing or false success states.
### Phase 5 — Our kitchen (`our-kitchen.html`)

- [x] Move the existing story section into its own page and expand only with facts confirmed by the owner.
- [x] Explain preparation, small batches, and sauces in concise, specific language.
- [x] Keep imagery out until real, approved kitchen or food photos are supplied; no imagery was present to localize.
- [x] Link naturally to the menu and visit pages.

**Acceptance:** The page builds trust with factual information and gives a clear next step without unsupported claims.

### Phase 6 — Visit us (`visit.html`)

- [x] Move the current address, hours, map, directions, and contact actions into this page.
- [ ] Verify the address, business name in Maps, map pin, phone number, opening hours, and holiday-hours wording with the owner before launch.
- [x] Keep the address and hours as selectable text in addition to the map embed.
- [x] Give the map iframe an accessible title and retain a direct directions link if the embed is blocked.
- [x] Make WhatsApp and directions actions easy to tap without crowding them together.

**Acceptance:** Visitors can find the shop and understand when it is open even if the map embed does not load.

### Phase 7 — Privacy and admin surfaces

- [x] Align `privacy.html` with the shared customer header/footer and describe the current browser and WhatsApp flow accurately.
- [x] Check privacy copy against the current frontend behavior; owner/legal review remains required before publishing.
- [x] Disable the client-side admin gate and orders query until staff authentication and authorization exist server-side.
- [ ] After backend protection exists, improve the admin layout for status scanning, search/filtering, empty/error states, and small-screen table access.

**Acceptance:** Public privacy information is accurate, and customer order details are not exposed by an unprotected admin screen.

### Phase 8 — Responsive and accessibility review

- [ ] Review Home, Menu, Checkout, Our kitchen, Visit us, and Privacy at 320px, 390px, tablet, and desktop widths.
- [ ] Remove horizontal overflow, clipped text, accidental overlaps, and sticky elements that cover content or focus.
- [ ] Keep touch targets at least 44px where practical and ensure form controls remain easy to operate.
- [ ] Check heading order, landmarks, link/button semantics, image alt text, form labels, error association, live announcements, and dialog/page focus behavior.
- [ ] Check text and control contrast in default, hover, selected, focus, disabled, and error states.
- [ ] Respect reduced-motion preferences and keep nonessential transitions brief.
- [ ] Confirm every page has a useful page title and a main heading.

**Acceptance:** Core browse and order tasks work by keyboard and touch on all target widths without clipping, overlap, or lost focus.

### Phase 9 — Content and visual finish

- [ ] Retain the existing warm, restrained identity while improving spacing, alignment, and hierarchy across pages.
- [ ] Replace decorative repetition with useful approved food and location content where available.
- [ ] Remove stale draft copy and ensure each page has one clear purpose and action hierarchy.
- [ ] Confirm prices, menu names, availability, hours, contact information, and location before launch.
- [ ] Review all pages for broken local links and assets.

**Acceptance:** The complete multi-page site reads consistently, all public facts are confirmed, and no page contains placeholder or draft content.

## Deferred backend work — complete known inventory

These items are intentionally deferred from the current UI/UX phase. Some existing client-side flows depend on them and should be treated as prototype behavior until the matching work is complete.

### A. Authentication and order data protection

- Replace the hardcoded admin password in `admin.js` with real server-backed authentication.
- Remove reliance on `sessionStorage` as proof of authorization.
- Restrict order reads and administrative updates to authenticated, authorized staff.
- Review and test Supabase Row Level Security policies for every table and operation.
- Confirm that public visitors cannot read customer details, change order/payment state, or access privileged functions.
- Use least-privilege roles and policies; document how staff accounts are provisioned and revoked.

### B. Safe order creation and validation

- Move order creation behind a trusted server endpoint or Supabase Edge Function.
- Recalculate totals from authoritative menu prices on the server; do not trust client-supplied item names, prices, quantities, or totals.
- Validate item availability, quantity limits, fulfillment details, phone format, and allowed payment methods server-side.
- Add database constraints for required fields, non-negative totals, allowed statuses, and valid payment states.
- Add duplicate-submission/idempotency handling and sensible abuse/rate controls.
- Decide whether the current schema needs explicit fulfillment type, pickup/delivery details, currency, and audit timestamps.
- Define order retention and deletion rules for personal information.

### C. Razorpay payment integration

- Create/configure the Razorpay account and use separate test and production credentials.
- Store secret keys only in server-side environment secrets; never ship them in browser code.
- Implement a trusted `create-order` function that calculates the amount from the validated order and creates a Razorpay order.
- Connect the frontend checkout to the returned order ID and public key ID.
- Implement server-side signature verification before marking an order paid.
- Handle success, failure, cancellation/dismissal, retries, and delayed webhook events consistently.
- Add and verify Razorpay webhooks for reliable payment-state reconciliation.
- Store provider order/payment identifiers and an auditable payment status history.
- Test successful, failed, cancelled, duplicate, and out-of-order payment events in test mode before launch.

### D. Supabase schema, policies, and data operations

- Review the deployed schema against `supabase/schema.sql` and the migration files; resolve drift.
- Confirm the public menu read policy exposes only available menu fields.
- Ensure the public order-insert policy cannot set privileged fields or inject arbitrary totals/statuses.
- Add secured staff-only policies/endpoints for order reads and status updates.
- Test policies using anonymous and authenticated roles, not only the dashboard/service role.
- Decide whether menu updates need an authenticated admin workflow or remain dashboard-managed.
- Add indexes and pagination for order history if volume requires them.
- Define backup, retention, and recovery expectations for order data.

### E. Admin operations

- Build authenticated order access and staff authorization before exposing the admin page.
- Add server-authorized status updates and a defined order status lifecycle.
- Decide whether filtering, searching, pagination, refresh behavior, and status metrics are needed operationally.
- Ensure customer-provided text is safely rendered; do not interpolate it into `innerHTML` without escaping or safe DOM APIs.
- Audit access to personal data and define who can see or export it.

### F. Configuration, deployment, and observability

- Move environment-specific configuration out of hardcoded source where appropriate; distinguish public anon keys from secrets.
- Rotate credentials if any privileged secret has ever been committed or exposed; public Supabase anon keys are not substitutes for RLS.
- Configure and validate production environment values for Vercel and Supabase functions.
- Add server-side error logging and operational alerts without logging sensitive personal or payment data.
- Add deployment checks for database migrations, function versions, and rollback procedures.
- Verify production domain, HTTPS, CORS/origin rules, and external service settings.

### G. Backend acceptance gate before production ordering

- Anonymous users can read only currently available menu entries.
- An order total is computed from trusted menu data and cannot be altered by browser requests.
- Anonymous users cannot read orders or change order/payment status.
- Staff access requires real authentication and is authorized by server/database policy.
- Payment status changes to paid only after successful server-side signature/webhook verification.
- Duplicate requests and payment callbacks do not create duplicate orders or double-process payments.
- Production secrets are server-side, and test/live credentials are separated.
- End-to-end order and payment cases are exercised against a staging environment.

## Suggested delivery sequence

1. Confirm business facts and available order methods.
2. Complete UI/UX changes that do not depend on backend changes; clearly mark any backend-dependent behavior as unavailable.
3. Review the customer flow across screen sizes and with keyboard navigation.
4. Start the deferred backend work with authentication/RLS and trusted order creation before enabling live orders or payments.
5. Complete payment integration and the backend acceptance gate before advertising online payment as available.

## Relationship to existing plans

This plan consolidates the UI work listed in `RAZORPAY-UI-PLAN.md` and the backend/payment items in that file and `tasks/plan.md`. Backend items remain deferred regardless of their status in older task lists; those checkboxes are not evidence that production authentication, payment verification, or policy testing has been completed.



