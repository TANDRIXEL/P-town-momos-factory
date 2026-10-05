# Ship-readiness audit — Ptown Momos Factory

**Audit date:** 5 October 2026  
**Scope:** Customer pages, shared styles, local routes/assets, browser scripts, Supabase access, Vercel settings, and public business details.

## Release position

**Conditional release for the current manual ordering flow only.** Menu browsing uses the live public Supabase read; customers can continue through WhatsApp or the supplied delivery-app listings. This is not yet a database-backed checkout, payment flow, or staff order-management system.

## Checks completed

- Live Supabase `menu_items` read responded with HTTP 200 and returned current menu entries.
- JavaScript parse check passed for `menu.js`, `checkout.js`, `admin.js`, and `app.js` after repairing checkout string literals that previously prevented `checkout.js` from parsing.
- HTML structural check found one H1 per page, no duplicate HTML IDs, and no missing local page/script/style/image references.
- `vercel.json` parses as JSON; `sitemap.xml` parses as XML and targets existing pages; CSS block braces are balanced.
- Core text/accent contrast pairs are above 4.5:1 (lowest checked pair: muted text on the soft surface, 4.79:1); white text on the primary button color is 6.19:1.
- Menu copy and JavaScript output were checked for mojibake; the corrupted currency, ellipsis, arrows, and minus glyphs were corrected.
- Direct Zomato and magicpin URLs are present on Home, Menu, Checkout, and Visit us; those links open in a new tab with `noopener noreferrer`.
- Narrow-screen Home layout now stacks the hero and trust points instead of retaining the desktop two-column grid.
- Vercel security headers now include `X-Content-Type-Options`, `Referrer-Policy`, and a restrictive `Permissions-Policy`.
- Vercel `cleanUrls` removes `.html` from deployed routes, so the sitemap now uses extensionless public paths. [Vercel configuration docs](https://vercel.com/docs/project-configuration/vercel-json#cleanurls)

## Backend and endpoint state

| Area | Current state | Ship action |
|---|---|---|
| Menu endpoint | Public read works in the audit. Only available menu items are requested by the frontend. | Verify live RLS policies in the Supabase dashboard; the browser key is public and protection depends on RLS. |
| Customer orders | Checkout validates in the browser and prepares a WhatsApp message. It does not create or save an order. | Keep copy explicit. Build trusted order creation before advertising saved/confirmed orders. |
| Anonymous database writes | The checked-in schema no longer creates an anonymous `orders` insert policy. Migration `002_remove_public_order_insert.sql` drops the known older policy. | Apply the migration to the live database and inspect for any other broad `orders` policies. It has not been applied from this workspace. |
| Payments | No payment endpoint or verified Razorpay flow is active. | Do not advertise online payment until server-side order creation, signature/webhook verification, and provider credentials are configured. |
| Staff admin | Browser password gate and public orders query have been removed. `/admin` is a `noindex` unavailable page; old JS files are inert. | Implement staff authentication, authorization, and server-side order reads before restoring the dashboard. |

The Supabase anonymous key in the public menu scripts is expected to be visible to browsers. No service-role key or payment secret is present in the checked-in frontend after the legacy scripts were disabled.

## Owner confirmations still needed

1. **Business identity/location:** The website says Ajmeera Colony, Pimpri and shows phone `+91 88570 29826`. The indexed result for the supplied [Zomato listing](https://www.zomato.com/pune/p-town-momo-factory-2-pimpri) (crawled five months ago) lists Ground Floor, D Building, Prem Park, Pimpri, phone `+91 77989 09960`, and hours of 4 pm–midnight. The website says 12 pm–11 pm. Confirm whether these are the same shop/branch and which address, phone, and hours the site should publish.
2. **Map spelling/pin:** The customer-facing location is spelled “Ajmeera Colony” while existing Maps search queries use “Ajmera Colony.” Confirm the official spelling and pin before updating the location links.
3. **Food photography:** The project contains the shop logo and a design screenshot, but no approved dish or kitchen photos. The visible “photos coming soon” copy was removed; provide real approved images before treating photography as complete.
4. **Delivery details:** Coverage areas, fees, and estimated times have not been supplied. Checkout correctly says the team must confirm them for each request.
5. **Production host:** The project sitemap names `ptownmomofactory.in`, but the production domain/TLS and Vercel deployment could not be verified from this audit environment. Confirm DNS, production deployment target, and that the sitemap domain is correct.
6. **Privacy notice:** Copy now describes the actual frontend behavior and third-party services. Obtain business/legal review before publication.

No rendered browser review of the local multi-page site was completed. The production domain could not be reached from this audit environment, so responsive review and external click-throughs should be done on the deployed Vercel preview before launch.

## Files changed in this audit

- `index.html`, `menu.html`, `checkout.html`, and `visit.html` — ordering links and customer-facing copy.
- `style.css` — hierarchy, focus treatment, and mobile Home layout.
- `menu.js`, `checkout.js` — encoding and syntax corrections.
- `privacy.html` — factual description of basket, checkout, database, and third-party handling.
- `admin.html`, `admin.js`, `app.js` — fail-closed retirement of the insecure browser-only admin and legacy direct-write flow.
- `supabase/schema.sql`, `supabase/migrations/002_remove_public_order_insert.sql` — remove public order insertion from the intended schema and provide a migration for existing deployments.
- `sitemap.xml`, `index-v2.html`, `vercel.json` — exclude private/draft pages from indexing, match Vercel clean URLs, and add response headers.
- `docs/README.md`, `docs/DEPLOY.md`, `UI-UX-POLISH-AND-DEFERRED-BACKEND.md` — align project instructions with the current implementation and open gates.
