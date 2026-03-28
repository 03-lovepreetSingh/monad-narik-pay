import { db } from "./src/db/client";
import * as dotenv from "dotenv";
import { sql } from "drizzle-orm";

dotenv.config();

async function seedRaw() {
  console.log("Seeding via raw SQL...");
  const TEST_MERCHANT_ID = "550e8400-e29b-41d4-a716-446655440000";
  try {
    await db.execute(sql`
      INSERT INTO merchants (id, wallet_address, api_key, webhook_url)
      VALUES (${TEST_MERCHANT_ID}, '0x7258a748482680F16c1aFd86117c573CfB931cFe', 'test-key', 'http://localhost:3000/webhook')
      ON CONFLICT (id) DO NOTHING
    `);
    console.log("✅ Raw seed complete");
  } catch (e) {
    console.error("Raw seed error:", e);
  }
}

seedRaw().catch(console.error).finally(() => process.exit());
