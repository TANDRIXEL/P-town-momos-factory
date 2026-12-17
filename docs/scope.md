# Scope and design decisions

This document explains why the site works the way it does, so future changes do not accidentally reintroduce an insecure flow.

## Why WhatsApp-only

The kitchen takes orders by WhatsApp. The site builds a message from the basket and contact details; the customer sends it themselves. There is no order confirmation on the site — the shop confirms by replying.

This keeps the site static and removes the need to handle customer data on a server.

## Why there is no online payment

`RAZORPAY-UI-PLAN.md` is a historical plan, not active work. Online payment would require:

1. A trusted server endpoint to create an order.
2. Server-side verification of the payment signature.
3. Only then, authenticated updates to payment status.

Doing any of that in the browser would let anyone forge an order or mark it paid. The `orders` table in `supabase/schema.sql` has RLS enabled with no anonymous policy for exactly this reason.

## Why the Supabase key is in the browser

The anon/publishable key identifies the public client. It is not a secret. RLS is the security boundary: anon clients can read only available menu rows, and cannot touch orders. Putting a `service_role` key in the frontend would remove that boundary.

## Why Supabase is authoritative

`menu-catalog.js` holds photo metadata for known dishes. It never appends a dish or changes a name, price, category, or availability. The menu shown to customers comes from `menu_items` in Supabase.

## What is intentionally not built

- Stored orders and order tracking
- Online payment and refunds
- Staff admin actions from the browser
- Customer accounts
