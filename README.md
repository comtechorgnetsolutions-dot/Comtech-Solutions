# COMTECH ICT Solutions

The COMTECH public website, enquiry system, invite-only staff dashboard, and organization-scoped client portal.

## Verified company details

The COMTECH letter dated 28 September 2026 identifies:

- **Email:** `comtechorgnetsolutions@gmail.com`
- **Phone:** `+254 704 783 526`
- **Contact:** Peter Ouma Otieno, ICT & Networks Specialist

These details appear on the public Contact page. The email address also receives enquiry and client-support notifications.

## Included routes

- `/` — public COMTECH homepage.
- `/business-ecosystem` — public six-pillar service catalogue.
- `/contact` — contact details and rate-limited, validated enquiry form.
- `/privacy` — public enquiry privacy notice. The data controller must review it and approve the retention schedule before launch.
- `/login` — invitation-only sign-in for staff and clients.
- `/dashboard-preview` — unauthenticated, read-only dashboard layout demo with fictional data only; it is isolated from business records and actions.
- `/dashboard` — authenticated staff enquiries, client invitations, project updates and support ticket management.
- `/portal` — authenticated client projects and support requests; database reads and mutations are organization-scoped.
- `/invite/[token]` — single-use, expiring client account activation.
- `/account/password` — secure first-login/change-password flow.
- `/account/mfa` — authenticator enrollment for staff and administrators.

The unauthenticated dashboard mockup is no longer served as a portal. The original approved visual mockup remains represented on the public homepage and is labeled as demonstration imagery.

## Run locally

Prerequisites: Node.js 24, npm, and Docker Desktop. A transactional email account is not needed to run the local website; real outbound email remains disabled until a provider and verified sender are configured.

1. Copy `.env.example` to `.env`. Its database is published only on loopback port `5433`, separate from a local PostgreSQL installation on port `5432`. Keep `.env` private and never commit it.
2. Install packages, start the local PostgreSQL container, and apply the database migration:

   ```powershell
   npm.cmd ci
   docker compose up -d db
   npm.cmd run db:generate
   npm.cmd run db:deploy
   ```

3. Create the initial administrator, then start the website bound to this computer:

   ```powershell
   npm.cmd run db:seed-admin
   npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
   ```

   The setup script displays one randomly generated initial password. Store it securely; the account must change it immediately after signing in. The first administrator must also enroll an authenticator app before viewing the staff dashboard.

4. Open `http://localhost:3000`. Enquiries are stored in PostgreSQL and visible in the staff dashboard. Without a mail provider, notification delivery is disabled and client/staff invitations show one-time local setup links to the administrator. Do not run the email worker until a real provider and verified sender are configured.

The site and database are restricted to loopback/local Docker networking. `npm run dev` requires a reachable database; business-data routes and forms are intentionally unavailable rather than falling back to pretend records. Do not expose this local setup to the public internet or use it for real customer data.

## Production deployment

This repository includes a PostgreSQL 17 + Next.js Docker Compose deployment. Follow [`docs/production-runbook.md`](./docs/production-runbook.md). Do not expose port 3000 directly to the internet; terminate HTTPS at a configured reverse proxy. Production startup deliberately fails if required secrets, a canonical HTTPS URL, or the verified transactional email provider is missing.

Public launch still requires an owner-controlled domain/host, non-example secret values, DNS/TLS, a verified sender address and Resend API key, a database backup/restore process, and final privacy/retention approval. None of those credentials were present in the supplied files; no secrets or public deployment are claimed.

## Security and validation

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd audit
```

Credentials are invite-only; passwords are bcrypt-hashed; initial credentials expire through a first-login password change; administrator/staff accounts require replay-protected TOTP MFA; MFA secrets are AES-GCM encrypted at rest; sessions are rechecked against active account/role versions; client records are server-side tenant-scoped; sign-ins and business record changes create audit events. Public enquiries are validated, size-limited, rate-limited, and transactionally stored with an email outbox item. The background worker retries email delivery, clears message bodies after successful delivery or terminal failure, and reports permanent failures to administrators.

The security controls do not replace HTTPS/reverse-proxy hardening, encrypted backups, a reviewed privacy notice/retention policy, access to a verified production mail provider, or operational monitoring and restore drills.
