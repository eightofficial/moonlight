import mongoose from "mongoose";

const MONGODB_URI = process.env.NEXT_APP_MONGODB_URI ;
const DIRECT_MONGODB_URI =
  "mongodb://ac-vhvjmx9-shard-00-00.kgsgfaf.mongodb.net:27017," +
  "ac-vhvjmx9-shard-00-01.kgsgfaf.mongodb.net:27017," +
  "ac-vhvjmx9-shard-00-02.kgsgfaf.mongodb.net:27017/" +
  "?replicaSet=atlas-1pd3ot-shard-0&authSource=admin&tls=true";

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      dbName: "moonlight",
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).catch((error) => {
      if (error?.code !== "EBADRESP") {
        throw error;
      }

      const credentials = MONGODB_URI.match(/^mongodb\+srv:\/\/([^@]+)@/)?.[1];
      if (!credentials) {
        throw error;
      }

      console.warn("MongoDB SRV lookup failed; retrying direct hosts.");
      return mongoose.connect(
        `mongodb://${credentials}@${DIRECT_MONGODB_URI.slice(10)}`,
        opts,
      );
    }).then((mongoose) => {
      console.log("=> New MongoDB Connection Established");
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectDB;