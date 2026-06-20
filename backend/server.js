const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes (to be implemented)
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running!' });
});

app.get('/api/teams', (req, res) => {
  res.json({ message: 'Teams endpoint - to be implemented' });
});

app.get('/api/schedule/:teamId', (req, res) => {
  res.json({ message: 'Schedule endpoint - to be implemented', teamId: req.params.teamId });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
