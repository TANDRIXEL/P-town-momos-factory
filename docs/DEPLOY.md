# Deployment and release checks

## Hosting

Deploy the contents of `P-town-momos-factory` as a static Vercel project. There is no build step. Vercel `cleanUrls` removes `.html` from page URLs; use `/menu`, `/visit`, `/our-kitchen`, `/checkout`, and `/privacy` in deployed links and sitemap entries.

## Supabase setup

1. Confirm `menu.js` and `checkout.js` point to the intended Supabase project and use its public anonymous key.
2. Keep Row Level Security enabled on every table.
3. Allow anonymous `SELECT` on `menu_items` only when `available = true`.
4. Do not allow anonymous reads, inserts, or updates on `orders`.
5. For an existing project, run `supabase/migrations/002_remove_public_order_insert.sql` and review all policies in Supabase.
6. Never put a service-role key, database password, Razorpay secret, or other private credential in HTML or client-side JavaScript.

The Supabase menu endpoint responded successfully in the latest audit. This does not prove that the live database policies match the checked-in schema; verify policies in the Supabase dashboard before launch.

## Current ordering and payment scope

The current Checkout validates details in the browser and opens a pre-filled WhatsApp message only after the visitor continues. It does not save an order or take payment. The old direct-write flow in `app.js` has been retired. Do not re-enable direct anonymous writes or advertise online payment until trusted server-side order creation and payment verification have been implemented and deployed.

The admin URL is a noindex unavailable page. Do not expose orders until real staff sign-in, authorization, and server-side data access are in place.

## Before launch

- Confirm the public domain, DNS, TLS, and Vercel project configuration. The domain in `sitemap.xml` is a project setting and must be verified against the actual deployment.
- Confirm the official business name, address spelling, map pin, phone number, opening hours, menu prices, availability, and delivery coverage/fees with the owner.
- Add only owner-approved dish photography; no dish photography is present in the project assets yet.
- Confirm the privacy notice with the business owner and any appropriate reviewer.
- Check the Home, Menu, Our kitchen, Visit us, Checkout, and Privacy routes on a deployed preview at desktop and mobile widths.
- Verify external WhatsApp, Zomato, magicpin, and map destinations.
- Recheck the public menu read and RLS policies after deployment.

## Deferred backend work

- Implement an authenticated, validated order endpoint and persistent order status lifecycle.
- Add server-side staff authentication and authorization before restoring an orders dashboard.
- Implement a payment provider only after account credentials and webhook verification are configured.
- Add rate limiting, input validation, monitoring, data retention rules, and operational backups for stored orders.