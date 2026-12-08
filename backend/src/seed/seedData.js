import dotenv from 'dotenv';
import { connectDB, isDBConnected } from '../config/db.js';
import { resetDemoData } from '../services/dataStore.js';

dotenv.config();

async function runSeed() {
  await connectDB();
  if (!isDBConnected()) {
    console.log('[AwasTrack Seed] MongoDB is not running; in-memory demo data is automatically active when the server starts.');
    process.exit(0);
  }
  await resetDemoData();
  console.log('[AwasTrack Seed] MongoDB seeded successfully with 6 users, 3 projects, beneficiaries, inspections, audit logs, and alerts.');
  process.exit(0);
}

runSeed();
