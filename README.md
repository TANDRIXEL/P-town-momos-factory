# Ptown Momos Factory

![Ptown Momos Factory](assets/logo.jpeg)

A static website for a neighbourhood momo kitchen in Ajmeera Colony, Pune. Customers browse a live menu, build a basket, and send a pre-filled order request on WhatsApp.

> [!NOTE]
> Orders are confirmed by the shop over WhatsApp. This site does not save orders or take online payment. See [Scope](docs/scope.md).

## What's in the repo

| Path | Purpose |
| --- | --- |
| `index.html`, `menu.html`, `our-kitchen.html`, `visit.html`, `privacy.html` | Public pages |
| `checkout.html` | Basket review and WhatsApp handoff (not indexed) |
| `menu.js`, `checkout.js` | Menu fetch, basket, and checkout behaviour |
| `menu-catalog.js` | Local photo metadata only; Supabase stays authoritative |
| `whatsapp.js` | One normalized business number for every CTA |
| `supabase/schema.sql` | Menu table, RLS policy, and the unused orders table |
| `scripts/generate-config.js` | Generates the gitignored browser config from env vars |
| `vercel.json` | Vercel build command, output, and security headers |
| `tests/` | Node unit tests |
| `e2e/` | Playwright browser smoke tests |
| `.github/workflows/ci.yml` | Unit, syntax, and browser checks on PRs |

## Quick start

```sh
cp .env.example .env    # fill in the public Supabase URL and anon key
npm run build           # writes config.local.js (gitignored)
npm run serve           # serves the repo root
```

Open `http://localhost:8000/menu.html`. Full steps are in [Local setup](docs/local-setup.md).

## Configuration

| Variable | Required | Notes |
| --- | --- | --- |
| `SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_URL` | Yes | Public Supabase project URL |
| `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Public anon/publishable key |
| `WHATSAPP_NUMBER` | No | Defaults to `918857029826`; 10-digit numbers get a `91` prefix |

The build fails with a clear error if either required value is missing. Only these values are environment-driven; business copy, links, and dish photos are page content. See [Configuration](docs/configuration.md) for precedence, the security model, and what is edited in files instead.

## Commands

```sh
npm run build      # generate config.local.js from .env / environment
npm run serve      # serve the repo root locally
npm test           # run unit tests
npm run test:e2e   # run browser smoke tests (needs Playwright Chromium)
npm run check      # syntax-check the site's JS files
```

## Deployment

Deployed on Vercel from `main`. Vercel env vars generate `config.local.js` at build time; no browser config is committed. See [Deploying to Vercel](docs/deploy.md).

For the owner-facing summary, see [CLIENT-HANDOFF.md](CLIENT-HANDOFF.md).
