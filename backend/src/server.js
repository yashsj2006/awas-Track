import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB, isDBConnected } from './config/db.js';
import { seedDatabaseIfEmpty } from './services/dataStore.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import governanceRoutes from './routes/governanceRoutes.js';
import citizenRoutes from './routes/citizenRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || !isProduction || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin is not allowed by CORS.'));
    },
  })
);
app.use(express.json({ limit: '16kb' }));

app.get('/api/health', (req, res) => {
  res.json({
    service: 'AwasTrack API',
    status: 'operational',
    databaseMode: isDBConnected() ? 'MongoDB' : 'In-Memory Demo Fallback',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/governance', governanceRoutes);
app.use('/api/citizen', citizenRoutes);

async function start() {
  if (isProduction && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be configured in production.');
  }
  if (isProduction && !process.env.DEMO_PASSWORD) {
    throw new Error('DEMO_PASSWORD must be configured in production.');
  }
  if (isProduction && !process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI must be configured in production.');
  }
  if (isProduction && allowedOrigins.length === 0) {
    throw new Error('CORS_ORIGIN must include the deployed frontend origin.');
  }

  const connected = await connectDB();
  if (isProduction && !connected) {
    throw new Error('MongoDB is required in production; refusing to start with temporary in-memory data.');
  }
  await seedDatabaseIfEmpty();
  app.listen(PORT, () => {
    console.log(`[AwasTrack Server] Listening on http://localhost:${PORT}`);
  });
}

start();
