require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { initDatabase, getStorageMode, getDbLocation } = require('./database/db');
const leadsRoutes = require('./routes/leadsRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 5000;

function getAllowedOrigins() {
  const configured = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

  if (process.env.NODE_ENV !== 'production') {
    const devDefaults = ['http://localhost:3000', 'http://127.0.0.1:3000'];
    for (const origin of devDefaults) {
      if (!configured.includes(origin)) {
        configured.push(origin);
      }
    }
  }

  return configured;
}

const allowedOrigins = getAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (curl, health checks, server-to-server)
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/$/, '');
      if (allowedOrigins.length === 0 || allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      const corsError = new Error(`Origin ${origin} is not allowed by CORS policy.`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));

app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    if (process.env.NODE_ENV !== 'test') {
      console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

app.get('/', (_req, res) => {
  res.status(200).json({
    service: 'LeadFlow CRM Backend API',
    status: 'running',
    database: getStorageMode(),
    endpoints: {
      health: '/api/health',
      leads: '/api/leads',
      stats: '/api/stats',
    },
  });
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: getStorageMode(),
  });
});

app.use('/api', leadsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`LeadFlow API server listening on port ${PORT}`);
      console.log(`Database engine (${getStorageMode()}) connected: ${getDbLocation()}`);
    });
  } catch (err) {
    console.error('Failed to start LeadFlow API server:', err);
    process.exit(1);
  }
}

startServer();
