# On-Call Manager

An open-source on-call schedule manager for technical teams. The initial MVP is a responsive Next.js web app backed by PostgreSQL, designed to be installed on phones as a Progressive Web App.

## Current features

- View upcoming on-call assignments in a responsive schedule.
- Add shifts, people, and optional rotations.
- Import schedules from CSV and export the schedule to CSV for spreadsheet workflows.
- Record basic change history for created and imported shifts.
- Installable PWA shell with static offline fallback. Schedule editing and data remain online-only.
- Docker Compose setup for local development.

## Requirements and quick start

Docker and Docker Compose are required. From the repository root:

```bash
docker compose up --build
```

Open `http://localhost:3000`. To stop, run `docker compose down` (use `docker compose down -v` only if you also want to delete local database data).

For running the app directly, use Node.js 20+ and a local PostgreSQL database:

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:migrate
npm run dev
```

## CSV format

CSV import requires `start`, `end`, and `person` headers. `rotation` and `notes` are optional. Start/end values should be ISO 8601 timestamps (for example `2026-07-12T09:00:00-04:00`) so the time zone is unambiguous. CSV imports create new shifts; they do not replace or deduplicate existing rows. Review the schedule after importing.

## Important security note

Authentication and authorization are not implemented. This is a local development MVP; do not expose it to the public internet or a shared production network until authentication, access control, secure secrets, backups, and operational review are added. It does not automate or write to any third-party production website. Any such integration requires explicit authorization and a supported interface from that site's owner.
