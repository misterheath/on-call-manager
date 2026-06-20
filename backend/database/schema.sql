-- Create Teams table
CREATE TABLE teams (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Technicians table
CREATE TABLE technicians (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  is_active BOOLEAN DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
);

-- Create Rotation Order table (the base rotation for each team)
CREATE TABLE rotation_orders (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL,
  rotation_position INTEGER NOT NULL,
  technician_id INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (technician_id) REFERENCES technicians(id) ON DELETE CASCADE,
  UNIQUE(team_id, rotation_position)
);

-- Create Schedule table (actual on-call assignments)
CREATE TABLE schedules (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL,
  date DATE NOT NULL,
  assigned_technician_id INTEGER,
  covering_for_technician_id INTEGER,
  is_holiday BOOLEAN DEFAULT FALSE,
  needs_coverage BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_technician_id) REFERENCES technicians(id),
  FOREIGN KEY (covering_for_technician_id) REFERENCES technicians(id),
  UNIQUE(team_id, date)
);

-- Create Swap Requests table (for technicians requesting swaps)
CREATE TABLE swap_requests (
  id SERIAL PRIMARY KEY,
  from_technician_id INTEGER NOT NULL,
  to_technician_id INTEGER NOT NULL,
  schedule_id INTEGER NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_at TIMESTAMP,
  approved_by INTEGER,
  reason TEXT,
  FOREIGN KEY (from_technician_id) REFERENCES technicians(id),
  FOREIGN KEY (to_technician_id) REFERENCES technicians(id),
  FOREIGN KEY (schedule_id) REFERENCES schedules(id),
  FOREIGN KEY (approved_by) REFERENCES technicians(id)
);

-- Create indexes for faster queries
CREATE INDEX idx_schedules_team_date ON schedules(team_id, date);
CREATE INDEX idx_technicians_team ON technicians(team_id);
CREATE INDEX idx_rotation_orders_team ON rotation_orders(team_id);
