# Deployment Guide — Ptown Momos Factory

## Prerequisites

- GitHub account
- Vercel account (free)
- Supabase project (set up per README)

## Step 1: Push to GitHub

```bash
git add .
git commit -m "Your commit message"
git push origin main
```

## Step 2: Import to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New > Project**
3. Select your GitHub repo (`P-town-momos-factory`)
4. Vercel auto-detects the config — click **Deploy**
5. Wait for the build to finish (usually < 1 minute)

## Step 3: Set Up Custom Domain (Optional)

1. In your Vercel project, go to **Settings > Domains**
2. Add your domain (e.g., `ptownmomofactory.in`)
3. At your DNS provider, add the records Vercel specifies:
   - `A` record → `76.76.21.21`
   - `CNAME` record → `cname.vercel-dns.com`
4. Wait for DNS to propagate (up to 24 hours, usually minutes)

## Step 4: Verify

- Visit your Vercel URL (e.g., `https://ptown-momos-factory.vercel.app`)
- Check the menu loads from Supabase
- Place a test order
- Visit `/admin.html` and verify the password gate works

## Environment Variables (Recommended for Production)

In Vercel, go to **Settings > Environment Variables** and add:

| Variable | Value |
|----------|-------|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Your Supabase anon key |

Then update `app.js` and `admin.js` to read from `import.meta.env.VITE_SUPABASE_URL` and `import.meta.env.VITE_SUPABASE_ANON_KEY` (requires Vite) — or keep them hardcoded for simplicity.

## Updating the Site

1. Make your changes locally
2. `git add . && git commit -m "Update" && git push`
3. Vercel auto-deploys the new version

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Menu not loading | Check Supabase URL/key in `app.js` |
| Orders not saving | Run `migrations/001_add_payment_status.sql` in Supabase |
| Admin page not loading | Check browser console for JS errors |
| Site not updating | Hard refresh (Ctrl+Shift+R) or check Vercel deploy status |
