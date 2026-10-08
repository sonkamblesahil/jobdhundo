import { MongoClient, Db } from "mongodb";

let client: MongoClient | null = null;
let connectionAttempted = false;
let isConnected = false;

export function sanitizeMongoUri(rawUri: string): string {
  try {
    const match = rawUri.match(/^(mongodb(?:\+srv)?:\/\/)(.*)$/);
    if (!match) return rawUri;
    const [, protocol, rest] = match;
    const lastAtIndex = rest.lastIndexOf("@");
    if (lastAtIndex === -1) return rawUri;
    const authPart = rest.substring(0, lastAtIndex);
    const hostPart = rest.substring(lastAtIndex + 1);
    const colonIndex = authPart.indexOf(":");
    if (colonIndex === -1) {
      return `${protocol}${encodeURIComponent(decodeURIComponent(authPart))}@${hostPart}`;
    }
    const user = decodeURIComponent(authPart.substring(0, colonIndex));
    const pass = decodeURIComponent(authPart.substring(colonIndex + 1));
    return `${protocol}${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${hostPart}`;
  } catch {
    return rawUri;
  }
}

export async function getDatabase(): Promise<Db | null> {
  const rawUri = process.env.MONGODB_URI?.trim();
  if (!rawUri) {
    return null;
  }

  const uri = sanitizeMongoUri(rawUri);

  if (isConnected && client) {
    try {
      return client.db(process.env.MONGODB_DB || "jobdhundo");
    } catch {
      return null;
    }
  }

  if (connectionAttempted && !isConnected) {
    return null;
  }

  connectionAttempted = true;

  try {
    const mongoClient = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    client = await mongoClient.connect();
    isConnected = true;
    return client.db(process.env.MONGODB_DB || "jobdhundo");
  } catch (err) {
    console.warn("MongoDB connection fallback active:", (err as Error).message);
    isConnected = false;
    client = null;
    return null;
  }
}

export async function getMongoClient(): Promise<MongoClient> {
  const rawUri = process.env.MONGODB_URI?.trim();
  if (!rawUri) throw new Error("MONGODB_URI is not configured");
  const uri = sanitizeMongoUri(rawUri);
  return new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  }).connect();
}
