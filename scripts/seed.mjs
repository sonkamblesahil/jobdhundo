import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.log("No MONGODB_URI set. Exiting.");
  process.exit(0);
}

const client = new MongoClient(uri);
await client.connect();
const collection = client.db(process.env.MONGODB_DB || "jobdhundo").collection("jobs");

// Remove sample jobs if present
const sampleSlugs = [
  "enterprise-technology-services-associate-program",
  "enterprise-technology-services-american-express-apprentice-program",
  "frontend-engineer-northstar-labs",
  "data-science-intern-vertex-systems",
];

const res = await collection.deleteMany({ slug: { $in: sampleSlugs } });
console.log(`Cleaned up ${res.deletedCount} sample listings from database.`);
await client.close();
