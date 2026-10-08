import fs from "fs";
import path from "path";
import { MongoClient, Db } from "mongodb";

let client: MongoClient | null = null;
let connectionAttempted = false;
let isConnected = false;
let collectionInitialized = false;

function getEnvLocalUri(): string | null {
  try {
    const envPath = path.join(process.cwd(), ".env.local");
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf8");
      const match = content.match(/^MONGODB_URI=(.*)$/m);
      if (match && match[1]?.trim()) {
        return match[1].trim();
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function getEffectiveMongoUri(): string | null {
  const envLocal = getEnvLocalUri();
  const sysEnv = process.env.MONGODB_URI?.trim();

  // If system env is set to localhost / 127.0.0.1, prioritize .env.local Atlas cluster
  if (sysEnv && !sysEnv.includes("127.0.0.1") && !sysEnv.includes("localhost")) {
    return sysEnv;
  }
  if (envLocal) {
    return envLocal;
  }
  return sysEnv || null;
}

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
  const rawUri = getEffectiveMongoUri();
  if (!rawUri) {
    return null;
  }

  const uri = sanitizeMongoUri(rawUri);

  if (isConnected && client) {
    try {
      const db = client.db(process.env.MONGODB_DB || "jobdhundo");
      if (!collectionInitialized) {
        collectionInitialized = true;
        await db.createCollection("jobs").catch(() => {});
        await db.collection("jobs").createIndex({ slug: 1 }).catch(() => {});
      }
      return db;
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
    const db = client.db(process.env.MONGODB_DB || "jobdhundo");
    if (!collectionInitialized) {
      collectionInitialized = true;
      await db.createCollection("jobs").catch(() => {});
      await db.collection("jobs").createIndex({ slug: 1 }).catch(() => {});
    }
    return db;
  } catch (err) {
    console.warn("MongoDB connection fallback active:", (err as Error).message);
    isConnected = false;
    client = null;
    return null;
  }
}

export async function getMongoClient(): Promise<MongoClient> {
  const rawUri = getEffectiveMongoUri();
  if (!rawUri) throw new Error("MONGODB_URI is not configured");
  const uri = sanitizeMongoUri(rawUri);
  return new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  }).connect();
}

export async function getMongoDiagnostics() {
  const rawUri = getEffectiveMongoUri();
  if (!rawUri) {
    return {
      configured: false,
      connected: false,
      error: "MONGODB_URI is not set.",
      help: "Add MONGODB_URI to .env.local",
    };
  }

  const uri = sanitizeMongoUri(rawUri);

  try {
    const testClient = new MongoClient(uri, {
      serverSelectionTimeoutMS: 6000,
      connectTimeoutMS: 6000,
    });
    await testClient.connect();
    const db = testClient.db(process.env.MONGODB_DB || "jobdhundo");
    
    // Explicitly create the collection and index so it appears in Atlas immediately
    await db.createCollection("jobs").catch(() => {});
    await db.collection("jobs").createIndex({ slug: 1 }).catch(() => {});
    
    const collections = await db.listCollections().toArray();
    await testClient.close();

    return {
      configured: true,
      connected: true,
      database: db.databaseName,
      collections: collections.map((c) => c.name),
      message: `Connected successfully! Database '${db.databaseName}' and collection 'jobs' are active.`,
    };
  } catch (err) {
    const msg = (err as Error).message || "";
    const isIpBlocked =
      msg.includes("SSL alert number 80") ||
      msg.includes("tlsv1 alert internal error") ||
      msg.includes("timed out") ||
      msg.includes("ETIMEDOUT") ||
      msg.includes("MongoServerSelectionError");

    return {
      configured: true,
      connected: false,
      error: msg,
      isIpBlocked,
      help: isIpBlocked
        ? "MongoDB Atlas Network Access blocked the connection (SSL alert 80). In MongoDB Atlas: Go to 'Network Access' -> '+ Add IP Address' -> click 'Allow Access from Anywhere' (0.0.0.0/0) -> click 'Confirm'."
        : msg,
    };
  }
}
