import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongoServer = null;

export async function connectDatabase(mongoUri) {
  mongoose.set("strictQuery", true);
  
  if (mongoUri === "mongodb://127.0.0.1:27017/curbwave" && process.env.NODE_ENV !== "production") {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 });
      console.log(`Connected to local MongoDB at ${mongoUri}`);
      return;
    } catch (err) {
      console.log("Local MongoDB not found on port 27017, falling back to MongoMemoryServer...");
      mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log(`Connected to MongoMemoryServer at ${uri}`);
      return;
    }
  }

  await mongoose.connect(mongoUri);
  console.log(`Connected to MongoDB at ${mongoUri}`);
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}
