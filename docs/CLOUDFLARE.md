# Hosting on Cloudflare

How `yahyakhaled.com` runs on Cloudflare, and how it got there from Vercel.
Moved on 29 December 2026: steps 1 to 4 are done, step 5 is optional and open.

## What runs where

| Part | Where | Notes |
| --- | --- | --- |
| Website | Cloudflare Worker `yahya-me` | Built with OpenNext from this repository |
| Address | `yahyakhaled.com` | `www.yahyakhaled.com` sends visitors to it (`next.config.ts`) |
| DNS | Cloudflare | The registration can follow later, see step 5 |
| Database | Neon (Postgres) | Not moved, nothing changes in it |
| Photos, videos, PDFs | Cloudflare R2 | Not moved |

## The move

The steps as they were done, to check a setting or to repeat them. Step 4 was
the switch.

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
*Secret*. Vercel does not show the saved values again, so the database address
comes from the database itself (Neon) and the admin password is typed anew:

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Neon connection string (pooled). Without it the site shows its built-in sample content |
| `ADMIN_PASSWORD` | Login for `/admin` |
| `ADMIN_SECRET` | Signs the admin session. Any long random text |
| `GOOGLE_SITE_VERIFICATION` | Google Search Console. Optional, the DNS record below does the same |

Photos, videos and PDFs need no keys: the bucket `yahya-me` is connected in
`wrangler.jsonc`, together with its public address (`R2_PUBLIC_URL`).

`NEXT_PUBLIC_PHOTO_URL` and `NEXT_PUBLIC_SITE_URL` are read while building.
Vercel had neither, so the built-in values are used.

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

The Vercel account is blocked, so changing the nameservers back would not bring
the site back. To undo a bad version, use Workers & Pages > `yahya-me` >
Deployments > Rollback.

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

\*** Uploads from the admin go through the site in parts of 8 MB, up to 500 MB
a file. The `R2_*` keys are only for running the site outside Cloudflare.
