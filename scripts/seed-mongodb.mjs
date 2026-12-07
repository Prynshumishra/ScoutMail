import fs from "node:fs/promises";
import path from "node:path";
import { MongoClient } from "mongodb";

try {
  process.loadEnvFile(path.join(process.cwd(), ".env.local"));
} catch {
  // .env.local optional
}

async function main() {
  const uri = process.env.MONGODB_URI?.trim();
  const dataPath = path.join(process.cwd(), "src", "data", "indian-startups.json");
  const raw = await fs.readFile(dataPath, "utf8");
  const dataset = JSON.parse(raw);

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();

  try {
    const parsedUrl = new URL(uri);
    const dbName =
      process.env.MONGODB_DB_NAME?.trim() ||
      parsedUrl.pathname.replace(/^\//, "").trim() ||
      "scoutmail";
    const db = client.db(dbName);

    const startupsCol = db.collection("startups");
    const foundersCol = db.collection("founders");

    await startupsCol.createIndex({ id: 1 }, { unique: true });
    await startupsCol.createIndex({ hqCity: 1 });
    await foundersCol.createIndex({ id: 1 }, { unique: true });
    await foundersCol.createIndex({ companyId: 1 });

    await startupsCol.bulkWrite(
      dataset.startups.map((s) => ({
        updateOne: { filter: { id: s.id }, update: { $set: s }, upsert: true }
      }))
    );

    await foundersCol.bulkWrite(
      dataset.founders.map((f) => ({
        updateOne: { filter: { id: f.id }, update: { $set: f }, upsert: true }
      }))
    );

    const [sCount, fCount] = await Promise.all([
      startupsCol.countDocuments(),
      foundersCol.countDocuments()
    ]);

    console.log(
      `Seeded MongoDB (${dbName}): ${sCount} startups, ${fCount} founders.`
    );
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("MongoDB seed failed:", err);
  process.exit(1);
});
