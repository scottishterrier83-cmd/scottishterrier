# Architecture decision record

## Decision

Use Next.js App Router with React for crawlable, server-rendered public pages and the admin UI, paired with an Express 5 server for JSON APIs, form processing, uploads, authentication, and transactional email. Both run in one Node process through `server.mjs`. PostgreSQL stores relational application data; Prisma Client uses its PostgreSQL driver adapter and Prisma Migrate owns the schema history.

## Data and application shape

PostgreSQL stores dogs, unique references, status history, dog photos, litters, parents and pedigree JSON, health records, private enquiries, appointments, waiting-list entries, content, settings, and hashed admin sessions. Public pages query only published records. Submission snapshots retain listing state at enquiry time. Owner-created records default to unpublished/private. Demo data has `DEMO-` references, a production guard, and a removal command.

## Hosting and configuration

Run a single long-running Node process on a host with Node.js 22.12 LTS or Node.js 24 LTS and PostgreSQL 14+. Development starts the Express custom server with Next development mode; production uses `npm run build` followed by `npm start`, which applies pending migrations before listening. `.env` is loaded through `@next/env`; configure `PORT`, `DATABASE_URL` (Neon direct URL for Prisma migrations), `DATABASE_URL_POOLED` (Neon pooled URL for app traffic), `SITE_URL`, `SESSION_SECRET`, `ADMIN_PASSWORD_HASH`, `FILE_STORAGE_DRIVER`, `TRUST_PROXY`, and optional SMTP variables through the environment or hosting dashboard. File storage can use local persistent disk paths (`PUBLIC_UPLOADS_DIR` and `PRIVATE_HEALTH_DIR`) or Neon Object Storage (`AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `NEON_PUBLIC_BUCKET`, and `NEON_PRIVATE_BUCKET`). The Neon driver uses a public-read bucket for dog photos and a private bucket streamed through the server for health documents. Use `sslmode=verify-full` in both Neon URLs to require TLS and certificate verification. Production preflight checks the selected storage driver's required configuration, an HTTPS origin, 32+ character session secret, valid scrypt password hash, and both database connections. HTTPS termination is expected at the host or reverse proxy. `/api/health` is a database-aware readiness check.

## Authentication and security

There is one owner login and no public accounts. `ADMIN_USERNAME` identifies the owner and the password is stored as an scrypt hash. Opaque random session tokens are stored hashed in PostgreSQL, with expiry, HttpOnly/SameSite cookies, and CSRF checks for mutations. Express sets security headers, uses parameterized Prisma queries, limits form sizes and upload sizes, checks same-origin submissions, and rate-limits public forms by IP and contact details. Public forms include consent, a honeypot, and a time-to-submit check. Production still needs host-level TLS, secret handling, backup access controls, and a security review.

## Images and private files

Owner dog images are uploaded through authenticated admin endpoints, transformed to WebP with Sharp, resized, and stripped of metadata before storage. The local driver stores them under `PUBLIC_UPLOADS_DIR/dogs`; the Neon driver stores them in the configured public-read bucket. Health documents are either stored under `PRIVATE_HEALTH_DIR` outside the public web root or in a separate private Neon bucket. They are served through controlled routes, including for published health records. Defaults remain inside the project for local development. Production must use Neon Object Storage or persistent directories, and a local private directory must never be mounted publicly. The owner interface warns about privacy, but launch operators should redact sensitive document information before publication. Back up both database records and stored files securely.

## Internationalisation

Public routes accept `?lang=en|fr`, with English as default. Shared navigation and common form strings have English and French variants. Owner content has English/French fields. The French experience and translated owner content are incomplete and need native-speaker review; see the requirements audit. The attached prompt refers to a French copy appendix that was not included.

## Email

Nodemailer supplies the SMTP transport behind small `notifyOwner` and optional customer-acknowledgement functions. Database writes complete before mail is attempted, so SMTP failure does not lose a form. Set `SMTP_HOST`, `SMTP_PORT`, optional `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `OWNER_EMAIL`, and `MAIL_FROM`; set `CUSTOMER_ACK_ENABLED=true` to enable acknowledgements. Delivery/retry monitoring is not included.

## Backups and trade-offs

Back up the PostgreSQL database and private uploads with the host's encrypted, scheduled backup facility. Keep an independent copy and periodically test restoration. A single application process reduces operational complexity; database availability and failover depend on the selected PostgreSQL host. Production hosting, restoration, SMTP deliverability, and security review were not available for verification in this workspace.
