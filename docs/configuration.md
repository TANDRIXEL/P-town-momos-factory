# Configuration reference

`scripts/generate-config.js` reads these variables from the environment and an optional local `.env`, and writes `config.local.js`:

```js
window.PTOWN_CONFIG = {
  supabaseUrl: '...',
  supabaseAnonKey: '...',
  whatsappNumber: '...',
};
```

## Variables

| Variable | Required | Description |
| --- | --- | --- |
| `SUPABASE_URL` | Yes | Public Supabase project URL, e.g. `https://abc.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_URL` | Alternative | Same value, accepted for Next-style deployments |
| `SUPABASE_ANON_KEY` | Yes | Public anon/publishable key used for reads |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Alternative | Same value, older naming |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Alternative | Same value, current Supabase naming |
| `WHATSAPP_NUMBER` | No | Business number; 10 digits get `91` prefixed |

## Precedence

The first non-empty value wins, in the order listed above. Real environment variables are never overridden by `.env`.

## WhatsApp normalization

`whatsapp.js` strips non-digits, accepts a 10-digit Indian mobile number or a full `91` + 10-digit number, and falls back to `918857029826` for anything else. Every CTA with `data-whatsapp-link` is rewritten from that single value.

## Security model

> [!IMPORTANT]
> Never put a `service_role` key, database password, or any other secret in these variables or in the frontend. A service-role key bypasses Row Level Security.

The anon/publishable key is public by design. Access is controlled by RLS in `supabase/schema.sql`:

- `menu_items`: anon clients may `SELECT` only rows where `available = true`.
- `orders`: no anonymous policy at all.

That is why a key visible in browser dev tools is harmless here: it cannot read or write anything private.

## Generated file

`config.local.js` is generated at build time and gitignored. Do not edit or commit it. On Vercel it exists only in the deployed output.
