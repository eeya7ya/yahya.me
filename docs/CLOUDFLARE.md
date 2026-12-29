# Hosting on Cloudflare

How `yahyakhaled.com` runs on Cloudflare, and how it gets there from Vercel.

## What runs where

| Part | Where | Notes |
| --- | --- | --- |
| Website | Cloudflare Worker `yahya-me` | Built with OpenNext from this repository |
| Address | `yahyakhaled.com` | `www.yahyakhaled.com` sends visitors to it (`next.config.ts`) |
| DNS | Cloudflare | The registration can follow later, see step 5 |
| Database | Neon (Postgres) | Not moved, nothing changes in it |
| Photos, videos, PDFs | Cloudflare R2 | Not moved |

## The move

Steps 1 to 3 change nothing for visitors. Step 4 is the switch.

### 1. The Worker

Workers & Pages > Create > Import a repository > `yahya.me`.

- Project name: `yahya-me` (the same as `name` in `wrangler.jsonc`)
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Non-production branch deploy command: `npx opennextjs-cloudflare upload`

Node 22 comes from `.node-version`. A push to `main` goes live; a push to
another branch only makes a test link.

### 2. The settings

Workers & Pages > `yahya-me` > Settings > Variables and Secrets, each one as a
*Secret*, with the same value as on Vercel:

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Neon connection string (pooled). Without it the site shows its built-in sample content |
| `ADMIN_PASSWORD` | Login for `/admin` |
| `ADMIN_SECRET` | Signs the admin session. Optional |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` | Uploads from the admin |
| `GOOGLE_SITE_VERIFICATION` | Google Search Console. Optional, the DNS record below does the same |

`NEXT_PUBLIC_PHOTO_URL` and `NEXT_PUBLIC_SITE_URL` are read while building. If
Vercel has them, add them under Settings > Build > Variables and secrets.

### 3. The domain's records

Add `yahyakhaled.com` to the same Cloudflare account (Free plan). Vercel holds
one record that was made by hand, and it has to be copied:

| Type | Name | Value |
| --- | --- | --- |
| TXT | `@` | `google-site-verification=8K9MNk13dChwA4aK6zXVThqfLm0byiwtLvNa1xy4JVQ` |

The `ALIAS` and `CAA` records at Vercel are Vercel's own. They stay behind.
There are no mail (`MX`) records.

Then, on the Worker: Settings > Domains & Routes > Add > Custom domain, for
`yahyakhaled.com` and again for `www.yahyakhaled.com`.

### 4. The switch

Vercel > Domains > `yahyakhaled.com` > Nameservers: type the two names that
Cloudflare gives for the domain. When Cloudflare shows the domain as active,
turn on SSL/TLS > Edge Certificates > Always Use HTTPS.

The way back: put `ns1.vercel-dns.com` and `ns2.vercel-dns.com` there again.
Keep the Vercel project until the new site has run for a few days.

### 5. The registration (optional)

The domain was bought at Vercel on 8 May 2026 and is paid until 8 May 2027.
Only the yearly bill is there; the site does not need it. To move that too:
Vercel gives a transfer code (Domains > the domain > Transfer out), and
Cloudflare takes it under Domain Registration > Transfer Domains. Cloudflare
charges one year and adds it to the domain. Until then the domain must stay in
the Vercel account.

## Working on the code

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development, as before |
| `npm run preview` | Builds for Cloudflare and runs it in Cloudflare's runtime (settings from `.dev.vars`) |
| `npm run deploy` | Builds and deploys from your computer (needs `npx wrangler login`) |

## Notes

\* The Worker is about 2.4 MB compressed. The limit is 3 MB on the free plan
and 10 MB on the paid one. The GitHub check "Cloudflare build" shows the size.

\** Every page reads its content from the database on each visit, so there is
no page cache to set up or clear.

\*** Uploads go from the browser straight to R2. The bucket's CORS policy must
allow `https://yahyakhaled.com`, so uploads do not work on the test link.
