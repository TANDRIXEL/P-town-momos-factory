# Implementation Plan: Ptown Momos Factory — Prototype to Production

## Overview
Transform the current single-file UI prototype into a fully functional website with a Supabase backend, Razorpay payments, and order management. The prototype has the design locked in — this plan wires up the backend and makes it real.

## Architecture Decisions

### Decision 1: File structure
**Split into separate files** (`index.html`, `style.css`, `app.js`) instead of the current single-file prototype.

**Rationale:** The prototype inlined everything for portability. For production, separating concerns makes the codebase maintainable — you can update styles without touching logic, and vice versa. Still 100% static — no build step needed.

### Decision 2: Backend — Supabase
Use Supabase for:
- **Database** — `menu_items` and `orders` tables (schema already in `supabase.sql`)
- **Auto-generated REST API** — no need to write a custom backend
- **Row Level Security** — public read on menu, public insert on orders, no public read on orders

### Decision 3: Ordering channels — WhatsApp (primary) + Razorpay (primary)
Both are equal, primary ordering options — not fallback vs primary:

- **WhatsApp ordering** — Customer builds cart, taps "Order on WhatsApp", a `wa.me` link opens with the full order pre-filled (items, quantities, total). Customer adds their name/address/phone in the message and sends. This is the **preferred** channel for most local customers.
- **Razorpay online payment** — Customer builds cart, fills checkout form, pays via UPI/card/netbanking. Order is saved to Supabase with payment status.

Both channels coexist. The cart panel shows both options side by side.

### Decision 4: Deployment
Deploy on **Vercel** (user's current platform). Free tier, Git integration, automatic deploys on push. Supabase and Razorpay are external services.

---

## Dependency Graph

```
supabase.sql (DB schema)
    │
    ├── Supabase client (app.js)
    │       │
    │       ├── Menu loading (replaces hardcoded MENU array)
    │       │
    │       └── Order submission (replaces prototype checkout)
    │               │
    │               └── Razorpay payment flow
    │                       │
    │                       └── Order confirmation + WhatsApp ordering
    │
    └── Admin order view (separate page or section)
```

---

## Task List

### Phase 1: Foundation (split files + DB setup)

**Task 1: Split prototype into separate files**
- Extract inline CSS → `style.css`
- Extract inline JS → `app.js`
- Update `index.html` to reference external files
- Keep all functionality identical to prototype

**Acceptance criteria:**
 [ ] Page renders identically to prototype, [ ] No console errors, [ ] Cart/filters/checkout all work

**Dependencies:** None

---

**Task 2: Set up Supabase database**
- Run `supabase.sql` in Supabase SQL editor
- Verify `menu_items` and `orders` tables created
- Confirm RLS policies are active
- Add `payment_status` column to `orders` (values: `pending`, `paid`, `failed`)

**Acceptance criteria:** [ ] Tables created, [ ] RLS policies active, [ ] Seed menu data inserted

**Dependencies:** None

---

### Phase 2: Core Features (wire up backend)

**Task 3: Load menu from Supabase**
- Replace hardcoded `MENU` array with `fetch()` from Supabase REST API
- Add loading state while fetching
- Keep fallback menu if Supabase is unreachable
- Map DB columns to existing UI format (`id`, `name`, `description`, `price`, `category`, `vegetarian`)

**Acceptance criteria:** [ ] Menu loads from DB, [ ] Category filters work, [ ] Fallback menu shows on error

**Dependencies:** Task 1, Task 2

---

**Task 4: Submit orders to Supabase**
- On checkout form submit, insert order into `orders` table
- Payload: `customer_name`, `phone`, `address`, `items` (JSONB), `total`, `payment_status: 'pending'`
- Show loading state on submit button
- Handle errors gracefully (show message to user)

**Acceptance criteria:** [ ] Order saved to DB, [ ] Loading state shows, [ ] Errors display nicely

**Dependencies:** Task 2, Task 3

---

**Task 5: Integrate Razorpay payments**
- On order submit, create Razorpay order (via Supabase Edge Function or client-side)
- Open Razorpay checkout modal
- On payment success: update order `payment_status` to `paid`
- On payment failure: update order `payment_status` to `failed`
- On COD: skip payment, order goes straight to `pending`

**Acceptance criteria:** [ ] Razorpay modal opens, [ ] Payment success updates DB, [ ] Payment failure handled, [ ] COD works without payment

**Dependencies:** Task 4

---

**Task 6: Order confirmation + WhatsApp ordering**
- After successful Razorpay payment, show confirmation with order details
- WhatsApp ordering: `wa.me` link opens with full order pre-filled (items, quantities, total) — customer adds name/address/phone and sends
- Both channels are equal primary options — cart panel shows both side by side
- Clear cart after successful order

**Acceptance criteria:** [ ] Confirmation shows after payment, [ ] WhatsApp link includes full order summary, [ ] Cart clears

**Dependencies:** Task 5

---

### Phase 3: Polish

**Task 7: Admin order view (simple)**
- Add a `/admin` page (or section) that lists all orders from Supabase
- Show: customer name, phone, items, total, status, payment status
- Simple table view, no auth (or basic auth for MVP)

**Acceptance criteria:** [ ] Orders list displays, [ ] Status/payment columns show, [ ] Data refreshes

**Dependencies:** Task 2

---

**Task 8: Form validation improvements**
- Real-time validation on blur (already in prototype, keep it)
- Phone number format validation (Indian format: +91 XXXXX XXXXX)
- Show inline error messages
- Prevent double-submit

**Acceptance criteria:** [ ] Validation works on all fields, [ ] Errors show inline, [ ] No double submits

**Dependencies:** Task 4

---

**Task 9: Loading states + empty states**
- Skeleton spinner while menu loads
- Empty cart state with CTA to menu
- Empty orders state in admin
- Toast notifications for actions (add to cart, order placed, etc.)

**Acceptance criteria:** [ ] Loading spinners show, [ ] Empty states look good, [ ] Toasts work

**Dependencies:** Task 3, Task 4

---

### Checkpoint: After Task 6
- [ ] Customer can browse menu, add to cart, checkout, pay via Razorpay
- [ ] Orders are stored in Supabase
- [ ] WhatsApp ordering works as a primary channel (pre-filled cart in wa.me message)
- [ ] Review with human before proceeding to Phase 3

---

### Phase 4: Deploy

**Task 10: Deploy to Vercel**
- Push to GitHub (already done)
- Connect repo to Vercel for auto-deploys on push
- Configure custom domain (if available)
- Test full flow on production URL

**Acceptance criteria:** [ ] Site live on public URL, [ ] Full order flow works, [ ] Mobile responsive

**Dependencies:** Task 6

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Supabase RLS misconfiguration | High — orders could be publicly readable | Test policies thoroughly before going live |
| Razorpay test mode vs live mode | Medium — payments might not process | Use test keys for development, switch to live for production |
| No server-side payment verification | Medium — could be spoofed | For MVP, client-side verification is acceptable; add Edge Function later |
| Admin page without auth | Low — orders visible to anyone with URL | Add basic auth or keep URL private for MVP |

## Confirmed Decisions

1. **Razorpay** — No account yet. Use placeholder keys (`rzp_test_`) for development, swap in real keys when ready.
2. **Supabase** — Existing project is valid: `eknxhahsqiqigrqymblt.supabase.co` with the anon key from the old `script.js`.
3. **Deployment** — Vercel (already in use). Connect the Git repo for auto-deploys on push.
4. **Admin access** — Keep it simple for now (private URL, no auth). Can add basic auth later.
