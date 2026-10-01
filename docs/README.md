# Ptown Momos Factory — Website

A static website for Ptown Momos Factory, Ajmeera Colony, Pune. Built with vanilla HTML/CSS/JS, Supabase backend, and deployed on Vercel.

## Tech Stack

- **Frontend:** Vanilla HTML, CSS, JavaScript (no framework, no build step)
- **Backend:** Supabase (PostgreSQL database + REST API)
- **Hosting:** Vercel (auto-deploy on Git push)
- **Payments:** Razorpay (coming soon)

## Project Structure

```
index.html          — Main website (menu, cart, checkout)
style.css           — All styles
app.js              — Menu loading, cart logic, order submission
admin.html          — Order management (password protected)
admin.js            — Fetches and displays orders from Supabase
privacy.html        — Privacy policy
supabase/schema.sql — Database schema
supabase/migrations/ — Database migration files
sitemap.xml         — SEO sitemap
vercel.json         — Vercel deployment config
```

## Local Development

1. Clone the repo
2. Open `index.html` in a browser, or run a local server:
   ```bash
   python3 -m http.server 8080
   ```
3. Visit `http://localhost:8080`

## Database Setup (Supabase)

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `supabase/schema.sql`
3. Run `supabase/migrations/001_add_payment_status.sql` to add missing columns
4. Copy your project URL and anon key from **Project Settings > API**
5. Update `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `app.js` and `admin.js`

## Admin Access

- Visit `/admin.html`
- Enter the admin password (default: `ptown2026` — **change this in production**)
- View all orders with status and payment info

## Updating the Menu

1. Go to your Supabase dashboard
2. Open the **Table Editor** → `menu_items`
3. Add, edit, or remove items
4. Changes reflect on the website immediately

## Deployment (Vercel)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repo
3. Vercel auto-detects the config and deploys
4. Every push to `main` triggers a new deployment

### Custom Domain

1. In Vercel, go to **Settings > Domains**
2. Add your domain (e.g., `ptownmomofactory.in`)
3. Update your DNS records as instructed

## Environment Variables

For production, move these to environment variables:

| Variable | Where | Purpose |
|----------|-------|---------|
| `SUPABASE_URL` | `app.js`, `admin.js` | Supabase project URL |
| `SUPABASE_ANON_KEY` | `app.js`, `admin.js` | Supabase public key |

## Support

For issues or questions, contact the developer or open a GitHub issue.
