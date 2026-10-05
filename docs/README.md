# Ptown Momos Factory

A static multi-page website for Ptown Momos Factory in Pune, built with HTML, CSS, and vanilla JavaScript and hosted on Vercel.

## Current customer flow

- Home, Menu, Our kitchen, Visit us, Checkout, and Privacy are static pages.
- The Menu page reads currently available items from Supabase using the public anonymous key.
- The basket stores only menu item IDs and quantities in the visitor's browser (`localStorage`).
- Checkout prepares a WhatsApp message. It does not create a database order or collect payment.
- Zomato and magicpin links go to the shop listings supplied by the owner.
- The admin page is intentionally disabled until staff authentication and authorization are implemented server-side.

## Local preview

Serve this directory as static files, for example:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`. Opening the pages as `file://` may block the Supabase request.

## Browser config / .env

Copy `.env.example` to `.env`, fill in the values, then generate the ignored browser config:

```bash
./scripts/env-to-config.sh
```

This writes `config.local.js`, which `menu.html` and `checkout.html` load before their scripts.

## Supabase

`menu.js` and `checkout.js` use the same Supabase project URL and public anonymous key. The current Supabase project URL and public anonymous key should come from `config.local.js`, generated from `.env`. The anonymous key is visible in browser code by design; it is not a secret. Never place a Supabase service-role key or payment secret in a client-side file.

The only public data access the current site needs is reading rows from `menu_items` where `available = true`. Row Level Security must remain enabled. The `orders` table must have no anonymous read, insert, or update policy.

For a new Supabase project, run `supabase/schema.sql`. For an existing project created from the older schema, run `supabase/migrations/002_remove_public_order_insert.sql` in the Supabase SQL Editor, then inspect its policies in the dashboard. `001_add_payment_status.sql` is a legacy migration for older database versions; the current schema already includes those columns.

The live menu read was checked during the latest site audit. Customer order creation is not implemented. Do not enable order or payment claims until a trusted server endpoint, staff authentication, and verified payment flow are deployed.

## Deployment

Deploy the contents of `P-town-momos-factory` as a static Vercel project. See `docs/DEPLOY.md` for the release checklist. The project uses Vercel `cleanUrls`, so deployed page URLs omit `.html`.

## Project files

- `index.html`, `menu.html`, `our-kitchen.html`, `visit.html`, `checkout.html`, `privacy.html` — customer pages
- `style.css` — shared design system and responsive styles
- `menu.js`, `checkout.js` — public menu and WhatsApp request flow
- `supabase/` — database schema and migrations
- `admin.html` — static unavailable notice; not an orders dashboard
- `app.js`, `admin.js` — retired client-side implementations, intentionally inert
- `sitemap.xml` — public pages only