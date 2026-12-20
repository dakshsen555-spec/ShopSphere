import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

export async function connectDB() {
  const uri = process.env.MONGO_URI?.trim();
  if (uri) {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
    return;
  }

  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log('Connected to embedded MongoDB');
}
