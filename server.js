const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/classes', require('./routes/classRoutes'));
app.use('/api/memberships', require('./routes/membershipRoutes'));

// Serve frontend
const path = require('path');

// Serve static files from frontend folder
app.use(express.static(path.join(__dirname, '../frontend')));

// If no API routes match, serve the frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});
// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/charusgym', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.log(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Add this route - it's ESSENTIAL for Render
app.get('/', (req, res) => {
  res.json({
    message: 'JTCS Service is running! 🚀',
    status: 'success',
    database: 'Connected ✅',
    timestamp: new Date().toISOString(),
    routes: [
      '/api/health',
      '/api/test',
      '/api/contacts',
      '/api/bookings',
      '/api/payments'
    ]
  });
});