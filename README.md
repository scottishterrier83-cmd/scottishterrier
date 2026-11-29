# Scottish Terrier Company

A server-rendered Next.js website with an Express backend and PostgreSQL storage managed by Prisma. The public site is a Scottish Terrier catalogue and enquiry experience; it has no shopping cart, checkout, payment, customer accounts, or fictional production listings.

## Stack and requirements

- Next.js App Router with React for public pages and admin UI
- Express 5 for `/api/*`, uploads, form handling, authentication, and email delivery
- Node.js 22.12 LTS or Node.js 24 LTS and PostgreSQL 14 or newer (Prisma 7's supported Node releases)
- Neon Object Storage or persistent disk for private health documents and public dog photos

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` only if you do not already have a `.env`; otherwise merge the needed settings without overwriting existing values. For Neon, set `DATABASE_URL` to the direct connection URL for Prisma migrations and `DATABASE_URL_POOLED` to the pooled URL for app traffic. Use `sslmode=verify-full` on both URLs to require TLS with certificate verification. Also set a unique `SESSION_SECRET` (32+ characters), `ADMIN_USERNAME`, and an `ADMIN_PASSWORD_HASH`.
3. Generate a scrypt hash for the admin password:

   ```powershell
   node -e "const c=require('node:crypto');const s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync('your chosen password',s,64).toString('hex'))"
   ```

4. Apply migrations if this database has not been initialized, then start Next.js and Express together:

   ```powershell
   npm run db:deploy
   npm run dev
   ```

   Routine development startup does not rerun migrations. For later schema changes, create and apply a migration deliberately with Prisma before starting the app.

5. Open `http://localhost:3000`. Visit `/admin` to sign in and add owner-supplied records.

## Gmail notifications

Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, and `SMTP_SECURE=false` for Gmail STARTTLS. Set `SMTP_USER` to your Gmail address, `SMTP_PASSWORD` to a Google App Password, and use that same Gmail address for `MAIL_FROM`. Set `OWNER_EMAIL` to the inbox that should receive website enquiries (it may be a different address). Google requires 2-Step Verification to create an App Password; see [Google's App Password instructions](https://support.google.com/accounts/answer/185833). Keep the App Password in `.env` locally and your host's secret settings in production, never in source control. Restart the server after changing environment values.

## Production deployment

This is a long-running custom Node server, not a serverless Next.js app. Use a Node host that supports a persistent disk for uploads, or configure Neon Object Storage with `FILE_STORAGE_DRIVER=neon` as described below. Use Node.js 22.12 LTS or 24 LTS; Prisma 7 does not recommend Node 26 Current for production. Configure `DATABASE_URL` with the Neon direct URL, `DATABASE_URL_POOLED` with the pooled runtime URL, `SITE_URL` as the final HTTPS origin (without a path), a unique 32+ character `SESSION_SECRET`, and a valid `ADMIN_PASSWORD_HASH`. On Render, set `SITE_URL` to the canonical custom domain you use to open the site, for example `https://example.com` (no path, query, or trailing slash). Configure SMTP plus `OWNER_EMAIL` and `MAIL_FROM` so enquiry notifications reach the owner.

### Neon Object Storage uploads

The app stores new dog photos in a public bucket and health documents in a separate private bucket. In the Neon Console, select the production branch, open **Object storage**, and create `stc-dog-photos` with access level **public_read** and `stc-health-documents` with access level **private**. The public bucket is readable by visitors; the private bucket is only accessed through the authenticated/admin or published-health routes in this app. Neon bucket access levels cannot be changed after creation, so choose carefully. Then add these variables to your local `.env` for local upload testing and to your hosting provider's environment settings for production:

```env
FILE_STORAGE_DRIVER=neon
AWS_ENDPOINT_URL_S3=https://YOUR-BRANCH.storage.c-15.us-east-1.aws.neon.tech
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=YOUR_NEON_STORAGE_CREDENTIAL_ID
AWS_SECRET_ACCESS_KEY=YOUR_NEON_STORAGE_CREDENTIAL_SECRET
S3_BUCKET=stc-dog-photos
NEON_PRIVATE_BUCKET=stc-health-documents
```

Get the branch's S3 endpoint from Neon Console → **Connect** → **Storage**. Create a Neon storage credential with `storage:read` and `storage:write` scopes and keep its secret in environment settings; do not commit it. With Neon storage enabled, persistent-disk upload paths are not required. New uploads go to Neon; files that were previously uploaded to local disk must be migrated separately or uploaded again. See [Neon Object Storage setup](https://neon.com/docs/storage/get-started), [bucket access levels](https://neon.com/docs/storage/buckets#access-levels), and [storage credentials](https://neon.com/docs/storage/authentication).

Development uses `.next-dev`; production builds use `.next`. Keep the development server on `npm run dev` so its route bundles stay isolated from production build output.

Run `npm run preflight:production`, then `npm run build`, then start with `npm start`. `npm start` validates production settings and applies Prisma migrations before listening. On hosts with a separate release/pre-deploy command, run `npx prisma migrate deploy` once as that release step and start one app instance; do not let multiple replicas race to apply migrations. Configure the host's trusted proxy hop count in `TRUST_PROXY`. Use `GET /api/health` as the database-aware readiness check. The health endpoint returns only `ok` or `unavailable`, without database details.

Before pointing a real domain at this Neon database, remove the fictional preview records with `npm run demo:remove` from a non-production shell that is configured for the same database, and confirm the admin overview is clear. This deletes demo-prefixed records; do not run it if you want to keep the populated preview. Review all owner contact details, policies, health content, translations, and uploaded documents before launch. Configure encrypted database and file-storage backups and test a restore. The deployment is not ready to accept real enquiries until SMTP, backups, owner content, and the selected file-storage provider have been verified on the selected host.

The server loads `.env` through Next's environment loader. Never commit `.env`; the included `.gitignore` excludes it. Prisma migrations use `DATABASE_URL` (the direct Neon URL); the app uses `DATABASE_URL_POOLED` when set. The production server refuses to start without a strong session secret and password hash. Existing SQLite data can be copied once with `npm run db:import-sqlite` after setting `DATABASE_URL` and applying migrations. The former SQLite migration files are archived under `docs/legacy-sqlite-migrations`; only `prisma/migrations` is used now.

## Commands

```powershell
npm run dev       # Next.js + Express development server
npm test          # Node test runner
npm run build     # Next.js production build
npm start         # Next.js + Express production server (after build)
npm run db:deploy # Apply PostgreSQL migrations
npm run db:studio # Browse the database with Prisma Studio
npm run db:import-sqlite # One-time import from data/site.sqlite, if present
npm run seed:demo # Add isolated fictional DEMO- records; refuses in production
npm run demo:remove # Remove demo-prefixed records
```

For deployment, build with `npm run build`, set `NODE_ENV=production`, `PORT`, `DATABASE_URL` (Neon direct URL), `DATABASE_URL_POOLED` (Neon pooled URL), `SITE_URL`, a unique `SESSION_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD_HASH`. Admin sign-in requires both username and password; keep the password stored as the scrypt hash. Add SMTP settings to enable owner notifications; customer acknowledgements also require `CUSTOMER_ACK_ENABLED=true`. Use HTTPS, encrypted database backups, and a host that supports the selected Node version. See [docs/architecture.md](docs/architecture.md) and [docs/assumptions.md](docs/assumptions.md).

## Routes

Public routes include home, available dogs and profiles, upcoming and previous litters and profiles, parents, enquiries, visit requests, waiting list, confirmation, guide and articles, FAQ, contact, policies, not-found, error, maintenance, sitemap, and robots. Private `/admin` manages listings, parents, health records and documents, development updates, enquiries, appointments, waiting list, FAQ, guide articles, testimonials, and settings.

## Prompt coverage

See [docs/requirements-audit.md](docs/requirements-audit.md) for a section-by-section implementation audit of the supplied prompt. That attachment ends at Section 22, despite references to Sections 23–29 and Appendix A; implementation decisions for the missing material cannot be verified against those absent requirements.
