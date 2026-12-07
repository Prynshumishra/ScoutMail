import { MongoClient, type Db } from "mongodb";

const DEFAULT_MONGODB_URI = "mongodb://127.0.0.1:27017/scoutmail";

interface GlobalMongoCache {
  clientPromise?: Promise<MongoClient>;
}

const globalForMongo = globalThis as unknown as GlobalMongoCache;

function getMongoUri(): string | null {
  const envUri = process.env.MONGODB_URI?.trim();
  if (envUri) return envUri;
  if (process.env.VERCEL) {
    return null;
  }
  return DEFAULT_MONGODB_URI;
}

function getDbName(uri: string): string {
  if (process.env.MONGODB_DB_NAME?.trim()) {
    return process.env.MONGODB_DB_NAME.trim();
  }
  try {
    const parsed = new URL(uri);
    const pathname = parsed.pathname.replace(/^\//, "").trim();
    if (pathname) return pathname;
  } catch {
    // fallback below
  }
  return "scoutmail";
}

export async function getMongoClient(): Promise<MongoClient> {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured in Vercel environment.");
  }
  if (!globalForMongo.clientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 20,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      socketTimeoutMS: 12000
    });
    globalForMongo.clientPromise = client.connect().catch((err) => {
      globalForMongo.clientPromise = undefined;
      throw err;
    });
  }
  return globalForMongo.clientPromise;
}

export async function getMongoDb(): Promise<Db> {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured in Vercel environment.");
  }
  const client = await getMongoClient();
  return client.db(getDbName(uri));
}
