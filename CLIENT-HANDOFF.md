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

These come from the page content and the WhatsApp configuration. Ask the developer before changing them yourself, because the number also appears in the deployment configuration.

## Updating the menu

The menu is read from Supabase, not from the website files.

1. Open Supabase → **Table Editor** → `menu_items`.
2. To add a dish, add a row with a name, price, category, and sort order.
3. To hide a dish, set `available` to `false`. It disappears from the site without deleting its details.
4. Set `vegetarian` for accurate labels.

The site updates on the next page load. No website code change or redeploy is needed for menu edits.

> [!NOTE]
> Dish photos come from the website, matched by dish name and preparation. Common names such as chicken steamed, paneer fried, veg schezwan, and kurkure already have a photo. Other new dishes appear without a photo until the developer adds one.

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
