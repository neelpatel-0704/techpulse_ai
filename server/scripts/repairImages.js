import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { repairExistingImages } from '../services/newsCollector.js';
import logger from '../utils/logger.js';

async function run() {
  try {
    await connectDB();
    const report = await repairExistingImages();
    console.log('Image repair report:', JSON.stringify(report, null, 2));
  } catch (error) {
    logger.error('Image repair script failed', { error: error.message });
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
