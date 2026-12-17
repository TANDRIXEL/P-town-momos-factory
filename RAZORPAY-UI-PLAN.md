# Historical plan — Razorpay Integration & UI Improvements

> **Status: deferred — do not implement as-is.** The current site uses WhatsApp-only checkout. It does not save orders or take payment, and the database intentionally has no anonymous `orders` writes. Do not re-enable public inserts, client-side payment updates, or payment status changes without a trusted server-side order and payment-verification flow.

This document is kept only as a record of previously proposed work. The phases below are not active tasks and are not part of the current release scope.

---

## Phase 1: Razorpay Integration

### Task 1.1: Set up Razorpay account & keys
- Create Razorpay account (razorpay.com)
- Get test keys: `rzp_test_xxxxxxxx` (Key ID) + Key Secret
- Add keys to a config section in `app.js` (replace placeholder)

### Task 1.2: Create Supabase Edge Function for order creation
- Function: `create-order`
- Input: `{ amount, currency: 'INR', receipt }`
- Calls Razorpay API to create an order
- Returns `{ razorpay_order_id, key_id, amount }`
- Stores the Razorpay order ID in the `orders` table

### Task 1.3: Wire up Razorpay checkout in the frontend
- On "Place order" (online payment):
  1. Call `create-order` Edge Function
  2. Open Razorpay checkout modal with returned `key_id` + `razorpay_order_id`
  3. On payment success: update order `payment_status` to `paid` in Supabase
  4. On payment failure: update order `payment_status` to `failed`
  5. On dismiss: show "Payment cancelled" message

### Task 1.4: Add payment verification (Edge Function)
- Function: `verify-payment`
- Input: `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`
- Verifies the signature using Key Secret (server-side only)
- Updates order status to `paid` only if signature is valid

### Task 1.5: Test the full payment flow
- Use Razorpay test cards (e.g., 4111 1111 1111 1111, any future expiry, any CVV)
- Verify order is saved with `payment_status: 'paid'`
- Verify failed payments are handled gracefully

---

## Phase 2: UI Improvements

### Task 2.1: Add skeleton loading states
- Replace "Loading menu…" text with animated skeleton cards
- Match the menu item card layout (same dimensions)
- Subtle pulse animation

### Task 2.2: Add empty state illustrations
- Empty cart: friendly illustration or icon + "Browse the menu" CTA
- Empty orders (admin): icon + "No orders yet" message
- Use inline SVG icons (no external dependencies)

### Task 2.3: Improve the checkout modal
- Add a success animation (checkmark) after order is placed
- Show order ID prominently
- Add "Track on WhatsApp" button in the confirmation
- Auto-close modal after 3 seconds on success

### Task 2.4: Add micro-interactions
- Button press feedback (scale down slightly)
- Card hover lift effect (already exists, enhance)
- Smooth transitions on category filter changes
- Toast slide-in animation (already exists, polish)

### Task 2.5: Improve mobile experience
- Sticky "View cart" button on mobile when cart has items
- Larger touch targets on mobile (min 44px)
- Optimize hero section for small screens
- Test on 320px width

### Task 2.6: Add a "Back to top" floating button
- Appears after scrolling past the hero
- Smooth scroll to top
- Hidden on mobile (use footer link instead)

### Task 2.7: Polish the admin page
- Add a stats bar at top (total orders, pending, paid, failed)
- Add filter buttons (All / New / Paid / Failed)
- Add search by name or phone
- Auto-refresh every 30 seconds

---

## Phase 3: Testing

### Task 3.1: Payment flow test
- Test successful payment (Razorpay test card)
- Test failed payment (Razorpay test scenario)
- Test dismissed payment
- Verify order status updates correctly in Supabase

### Task 3.2: UI test
- Test on Chrome, Safari, Firefox
- Test on mobile (iOS + Android)
- Test with slow 3G network
- Verify no console errors

### Task 3.3: Accessibility test
- Run Lighthouse accessibility audit
- Verify all interactive elements are keyboard accessible
- Check color contrast ratios

---

## Summary (historical)

| Phase | Tasks | Status |
|-------|-------|--------|
| 1. Razorpay | 1.1–1.5 | Deferred |
| 2. UI | 2.1–2.7 | Partly superseded by the current design |
| 3. Testing | 3.1–3.3 | Deferred with phase 1 |

**Current scope:** WhatsApp checkout and menu browsing only. Online payments and stored orders require a separate, reviewed backend design.
