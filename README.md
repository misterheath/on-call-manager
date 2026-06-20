# On-Call Manager

An open-source on-call schedule manager for tech teams. Manages rotations, swaps, coverage, and holidays across multiple teams.

## Problem Solved

- **No more Excel spreadsheets** for managing on-call rotations
- **Single source of truth** for who's on-call
- **Easy swap management** for technicians
- **Supervisor control** over schedule changes
- **Ready for alerting system integration** (Twilio, PagerDuty, etc.)

## Teams Supported

- **Pocket (East)**: 9 technicians, rotating weekly
- **North**: 8 technicians, custom rotation
- **West**: 8 technicians, custom rotation

## Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: React + Vite
- **Database**: PostgreSQL
- **Hosting**: Render or Railway (recommended)

## Quick Start

### Prerequisites

- Node.js 16+
- PostgreSQL 12+
- Git

### Setup

#### 1. Clone the repo

```bash
git clone https://github.com/misterheath/on-call-manager.git
cd on-call-manager
```

#### 2. Set up the database

```bash
# Create a PostgreSQL database
psql -U postgres
CREATE DATABASE on_call_manager;
\q

# Run the schema
psql -U postgres -d on_call_manager -f backend/database/schema.sql
```

#### 3. Set up the backend

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
npm install
npm run dev
```

Backend should run on `http://localhost:5000`

#### 4. Set up the frontend

```bash
cd ../frontend
npm install
npm run dev
```

Frontend should run on `http://localhost:3000`

## Project Structure

```
on-call-manager/
├── backend/
│   ├── database/
│   │   └── schema.sql          # PostgreSQL database schema
│   ├── server.js               # Express server
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Main React component
│   │   └── App.css
│   ├── index.html
│   └── package.json
└── README.md
```

## Data Models

### Teams
Stores the three teams: Pocket, North, West

### Technicians
Stores all technicians with their team, contact info, and status

### Rotation Orders
Defines the base rotation order for each team (e.g., Pocket: MIKE F → AL → ADOLFO → ...)

### Schedules
Actual on-call assignments, including coverage swaps and holidays

### Swap Requests
Technicians can request swaps; supervisors can approve/deny

## Next Steps

- [ ] Implement team management API
- [ ] Implement technician management API
- [ ] Implement rotation calculation logic
- [ ] Build schedule management UI
- [ ] Add swap request functionality
- [ ] Add holiday management
- [ ] Create alerting system webhook
- [ ] Deploy to production

## Contributing

Contributions welcome! Please open issues and pull requests.

## License

MIT
