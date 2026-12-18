# Ptown Momos Factory — handoff

## What the website does

A customer opens the site, browses the menu, adds dishes to a basket, and fills in their name and phone number. The site then prepares a WhatsApp message with the full order. The customer sends it in WhatsApp, and the kitchen confirms the order by replying.

The site does **not** take online payment, save orders, or send messages on the customer's behalf.

## Business details currently on the site

| Detail | Value shown |
| --- | --- |
| Name | Ptown Momos Factory |
| Location | Ajmeera Colony, Pimpri, Pune |
| Opening hours | Daily, 12 pm to 11 pm |
| WhatsApp | +91 88570 29826 |
| Website | https://ptownmomofactory.in |
| Also on | Zomato, magicpin |

Only the WhatsApp number can be changed in the deployment configuration (`WHATSAPP_NUMBER`). The name, address, hours, domain, and ordering links are page content; ask the developer to change them. The number printed in the page source is a fallback for visitors without JavaScript.

| Change | Where it lives |
| --- | --- |
| WhatsApp number | Vercel env var `WHATSAPP_NUMBER` |
| Name, address, hours | The `.html` pages |
| Domain name | Canonical tags, `sitemap.xml`, `robots.txt` |
| Zomato, magicpin, and map links | The `.html` pages |
| Dish names and prices | Supabase `menu_items` |
| Dish photos | `menu-catalog.js` and `assets/dishes/` |

## Updating the menu

The menu is read from Supabase, not from the website files.

1. Open Supabase → **Table Editor** → `menu_items`.
2. To add a dish, add a row with a name, price, category, and sort order.
3. To hide a dish, set `available` to `false`. It disappears from the site without deleting its details.
4. Set `vegetarian` for accurate labels.

The site updates on the next page load. No website code change or redeploy is needed for menu edits.

> [!NOTE]
> Dish photos come from the website, matched by an exact dish name or a known alias in `menu-catalog.js`. A renamed or new dish appears without a photo until the developer adds its name to that file and supplies the image.

## What is not included

- Online payment or refunds
- Order tracking or customer accounts
- Automatic order emails or messages
- A staff dashboard

These need a reviewed backend before they can be added safely.

## Requesting a change

Send the developer:

- The exact text or number to change
- Which page it is on (Home, Menu, Our kitchen, Find us, Privacy, or Checkout)
- Any new photo, with confirmation that it may be used

For technical setup and deployment details, see [README.md](README.md) and [docs/deploy.md](docs/deploy.md).
