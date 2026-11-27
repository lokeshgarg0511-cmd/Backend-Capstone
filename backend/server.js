require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { Server } = require('socket.io');

const path = require('path');
const fs = require('fs');

const connectDB = require('./config/db');
const { initSocketIO } = require('./sockets');
const { generalLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const setupAdmin = require('./utils/createAdmin');

// Routes
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: [CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:3001', 'http://127.0.0.1:3001'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true
  }
});

// Initialize socket rooms and listeners
initSocketIO(io);

// Expose io instance in Express app
app.set('io', io);

// Security Middleware
app.use(
  helmet({
    crossOriginResourcePolicy: false
  })
);

app.use(
  cors({
    origin: [CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:3001', 'http://127.0.0.1:3001'],
    credentials: true
  })
);

// General request rate limiter for API endpoints
app.use('/api', generalLimiter);

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve built frontend assets
const frontendDist = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDist));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'EventPass API',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/users', userRoutes);

// Non-API routes serve frontend SPA index.html
app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(frontendDist, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  next();
});

// 404 Route Handler for undefined API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found on endpoint ${req.originalUrl}`
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

// Connect DB & Start Server
const startServer = async () => {
  try {
    const conn = await connectDB();
    if (conn) {
      // Auto-check or initialize platform admin account
      await setupAdmin().catch((err) => {
        console.warn(`[Admin Auto-Setup Note] ${err.message}`);
      });
    }

    server.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(`  EVENTPASS BACKEND API SERVER RUNNING        `);
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  Port:        ${PORT}`);
      console.log(`  Base URL:    http://localhost:${PORT}`);
      console.log(`  Socket.IO:   Ready for real-time events     `);
      console.log(`===============================================`);
    });
  } catch (error) {
    console.error(`Fatal server startup error: ${error.message}`);
    process.exit(1);
  }
};

startServer();

module.exports = { app, server };
