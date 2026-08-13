import express from 'express';
import cors from 'cors';
import { checkConnection } from './config/database.js';

import dashboardRoutes from './routes/dashboardRoutes.js';
import developerRoutes from './routes/developerRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import skillRoutes from './routes/skillRoutes.js';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/developers', developerRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/skills', skillRoutes);

// Health check endpoint
app.get('/api/health', async (req, res) => {
  const dbHealth = await checkConnection();
  
  if (dbHealth.connected) {
    return res.status(200).json({
      success: true,
      message: 'Server and CognoDB are healthy',
      database: 'connected'
    });
  } else {
    return res.status(503).json({
      success: false,
      message: 'CognoDB is unavailable',
      database: 'disconnected'
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found: ${req.method} ${req.originalUrl}`
  });
});

export default app;
