# On-Call Manager

An open-source on-call schedule manager for technical teams. The initial MVP is a responsive Next.js web app backed by PostgreSQL, designed to be installed on phones as a Progressive Web App.

## Current features

- View upcoming on-call assignments in a responsive schedule.
- Add shifts, people, and optional rotations.
- Import schedules from CSV and export the schedule to CSV for spreadsheet workflows.
- Record basic change history for created and imported shifts.
- Sign in with an administrator-created local account or an approved Microsoft account.
- Installable PWA shell with static offline fallback. Schedule editing and data remain online-only.
- Docker Compose setup for local development.

## Requirements and quick start

Docker and Docker Compose are required. Copy `.env.example` to `.env`, generate a unique secret with `openssl rand -base64 32`, and set it as `NEXTAUTH_SECRET` in `.env`. Leave `NEXTAUTH_URL` as `http://localhost:3000` for local use. Then, from the repository root:

```bash
docker compose up --build
```

In a second terminal, create an account before opening `http://localhost:3000`:

```bash
docker compose exec app npm run accounts -- create-local user@example.com
```

Enter and confirm the password at the prompts; it must be 12–1024 characters. To stop, run `docker compose down` (use `docker compose down -v` only if you also want to delete local database data).

For running the app directly, use Node.js 20+ and a local PostgreSQL database:

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:migrate
npm run accounts -- create-local user@example.com
npm run dev
```

Set `NEXTAUTH_SECRET` in `.env` before starting the app. `DATABASE_URL` must point to a database you control. The `db:migrate` command currently uses `prisma db push`; it is not a versioned migration system.

## Account administration

Only an operator with access to the app host or container and database can provision accounts. There is no public registration or password reset. Use `npm run accounts --` followed by one of the following, or prepend `docker compose exec app` when using Compose:

- `create-local user@example.com`: create a local account with an interactively entered password.
- `reset-local user@example.com`: set a new password and invalidate existing sessions.
- `remove-local user@example.com`: revoke a local account and its sessions.
- `allow-microsoft OBJECT_ID`: approve a Microsoft user by their tenant-specific Entra user object ID (a GUID).
- `remove-microsoft OBJECT_ID`: revoke that user's access and sessions.

Email addresses are normalized to lowercase. Local accounts lock for 15 minutes after five failed attempts. Administrators can reset a password to unlock an account. All approved users currently have the same ability to view, add, import, and export schedules; there are no separate administrator roles in the app.

## Microsoft sign-in

An organization administrator must register a **single-tenant** Microsoft Entra ID application, configure the web redirect URI as `NEXTAUTH_URL` followed by `/api/auth/callback/azure-ad`, and provide its tenant ID, client ID, and client secret as `AZURE_AD_TENANT_ID`, `AZURE_AD_CLIENT_ID`, and `AZURE_AD_CLIENT_SECRET` in `.env`. Restart the app after changing these values. The redirect URI and `NEXTAUTH_URL` must exactly match the actual app URL; use HTTPS for any non-local deployment.

Approve each user using the user's **object ID in that tenant**, not their email address. Microsoft accounts are not automatically linked to local accounts. Enforce MFA and other sign-in policies in Entra; local passwords do not support MFA. Microsoft sign-in requires valid organization credentials and configuration and cannot be tested without them.

## CSV format

CSV import requires `start`, `end`, and `person` headers. `rotation` and `notes` are optional. Start/end values should be ISO 8601 timestamps (for example `2026-07-12T09:00:00-04:00`) so the time zone is unambiguous. CSV imports create new shifts; they do not replace or deduplicate existing rows. Review the schedule after importing.

## Important security note

This remains a local development MVP: the existing Next.js dependency has known security advisories, and local sign-in needs deployment-level rate limiting and operational security review. Do not expose it to the public internet or a shared production network until dependencies are updated, HTTPS, secure secrets, backups, and access controls have been reviewed. Do not reuse the example database credentials outside local development. The Compose ports bind to localhost. Local login lockout is not a substitute for network-level rate limiting, and all approved users can modify schedules. There is no password recovery or local MFA.

The service worker now caches only a generic offline page, not schedules. If you previously installed the old MVP, reconnect and reload it so the updated service worker can remove its old offline cache.

The app does not automate or write to any third-party production website. Any such integration requires explicit authorization and a supported interface from that site's owner.

## Authentication integration checks

Against a disposable, already-migrated database and running app, set `DATABASE_URL`, `NEXTAUTH_URL`, and `AUTH_TEST_ALLOW_DB_WRITES=1`, then run `npm run test:auth`. The checks create and remove test accounts. Do not point them at a shared or production database.
