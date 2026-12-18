# Deploying to Vercel

The site is a static deployment. Vercel generates the browser config during the build, so a fresh clone needs no committed configuration file.

## 1. Import the repository

Create a Vercel project from `TANDRIXEL/P-town-momos-factory`. Use the default framework detection (no framework) and the root directory.

`vercel.json` sets:

- `buildCommand`: `npm run build`
- `outputDirectory`: `.` (the repo root)
- Basic security headers

It deliberately does **not** set `cleanUrls`, so the `.html` page paths stay canonical and match `sitemap.xml`.

## 2. Add environment variables

In **Project Settings → Environment Variables**, add for Production and Preview:

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | Public Supabase project URL |
| `SUPABASE_ANON_KEY` | Public anon/publishable key |
| `WHATSAPP_NUMBER` | Optional; otherwise the built-in default is used |

Use only public values. See [Configuration](configuration.md).

## 3. Build and deploy

Trigger a deploy. During the build, `scripts/generate-config.js` writes `config.local.js`. If a required variable is missing, the build fails with an explicit message rather than deploying a broken site.

`.vercelignore` keeps `supabase/`, `tests/`, `.env.example`, and the historical plan out of the deployment output.

## 4. Verify the deployment

- `/menu.html` loads available dishes and category filters.
- `/` and `/visit.html` WhatsApp buttons open the same number as checkout.
- `/checkout.html` prepares a WhatsApp message with encoded items and contact details.
- Canonical tags and `sitemap.xml` use the same `.html` paths.
- No `config.local.js` or env values are committed to Git.
