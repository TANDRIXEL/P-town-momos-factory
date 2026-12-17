# Local setup

This guide gets the site running on your machine with a live menu.

## 1. Requirements

- Node.js 20.12 or newer (for `process.loadEnvFile`)
- A public Supabase URL and anon/publishable key for the project
- Any static file server

## 2. Add configuration

```sh
cp .env.example .env
```

Edit `.env`:

```ini
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-publishable-key
WHATSAPP_NUMBER=918857029826
```

The `NEXT_PUBLIC_*` names also work. `.env` and the generated `config.local.js` are gitignored.

## 3. Generate browser config

```sh
npm run build
```

This writes `config.local.js` in the repo root. If a required value is missing, the command stops with the name of the missing variable.

## 4. Serve the site

Serve the **repo root** so `config.local.js`, the pages, and `assets/` share one origin:

```sh
npx serve .
```

Then open `http://localhost:8000/menu.html`.

> [!TIP]
> If `npx serve` is unavailable, use any other static server, such as `python3 -m http.server 8000`. The server must serve the repo root.

## 5. Verify

- The menu shows dishes and category filters.
- Adding a dish increments the basket count.
- The WhatsApp button on the home, menu, visit, and privacy pages uses the same number.
- `npm test` and `npm run check` both pass.

## Troubleshooting

| Symptom | Cause |
| --- | --- |
| "Menu temporarily unavailable" | `config.local.js` missing, wrong URL/key, or RLS policy not applied |
| WhatsApp number is the default | Config not generated, or an invalid `WHATSAPP_NUMBER` was supplied |
| `404` for `config.local.js` | You skipped `npm run build` |

If the menu is empty but loads without an error, there are no rows with `available = true` in `menu_items`.
