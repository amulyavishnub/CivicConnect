const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;

function isConfiguredMongoUri(uri) {
  if (!uri) return false;
  if (uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster-url>')) {
    return false;
  }
  return uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');
}

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  if (isConfiguredMongoUri(env.mongoUri)) {
    try {
      const conn = await mongoose.connect(env.mongoUri, {
        serverSelectionTimeoutMS: 8000,
      });
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn.connection;
    } catch (err) {
      if (!env.allowMemoryDbFallback || env.nodeEnv === 'production') {
        throw err;
      }
      console.warn(`Primary MongoDB connection failed (${err.message}). Falling back to local persistent MongoMemoryServer.`);
    }
  } else if (!env.allowMemoryDbFallback || env.nodeEnv === 'production') {
    throw new Error('MONGO_URI is not configured. Set a valid MongoDB Atlas connection string in backend/.env.');
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  const dbPath = path.resolve(__dirname, '../../.local-mongo');
  fs.mkdirSync(dbPath, { recursive: true });

  try {
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });
  } catch (err) {
    // Fallback to ephemeral in-memory if wiredTiger lock or path issue occurs
    memoryServer = await MongoMemoryServer.create();
  }

  const uri = memoryServer.getUri();
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB Memory Server connected (local dev fallback): ${uri}`);
  return conn.connection;
}

async function disconnectDB() {
  try {
    if (memoryServer && mongoose.connection.readyState === 1) {
      await mongoose.connection.db.admin().command({ fsync: 1 });
    }
  } catch {
    // ignore fsync errors during shutdown
  }
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
