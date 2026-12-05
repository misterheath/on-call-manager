# On-Call Manager

An open-source on-call schedule manager for technical teams.

## MVP features

- Responsive Next.js web interface
- PostgreSQL-backed members, rotations, and shifts
- CSV/Excel-style schedule import and CSV export
- Installable Progressive Web App shell
- Docker Compose local development
- Explicit production transfer integration placeholder

## Requirements

- Node.js 20+
- Docker and Docker Compose

## Quick start

```bash
cp .env.example .env
docker compose up --build
```

Open `http://localhost:3000`.

No authentication is enabled in the MVP. Add authentication before exposing it to an untrusted network.

## Commands

```bash
npm install
npm run db:generate
npm run db:migrate
npm run dev
```

## Development model

CSV import is intentionally the first data-ingestion path. A production website integration should be implemented only by the organization that owns that website and can authorize and audit transfers.
