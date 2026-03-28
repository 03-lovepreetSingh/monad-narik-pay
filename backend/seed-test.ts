import { db } from "./src/db/client";
import { merchants } from "./src/db/schema";
import * as dotenv from "dotenv";

dotenv.config();

const TEST_MERCHANT_ID = "550e8400-e29b-41d4-a716-446655440000";

async function seed() {
  console.log("Seeding test merchant...");
  try {
    const res = await db.insert(merchants).values({
      id: TEST_MERCHANT_ID,
      apiKey: "test-key",
      walletAddress: "0x7258a748482680F16c1aFd86117c573CfB931cFe",
      webhookUrl: "http://localhost:3000/webhook"
    });
    console.log("✅ Seed complete:", res);
  } catch (e: any) {
    console.error("Seed error details:", e.message, e.stack);
  }
}

seed().catch(console.error).finally(() => process.exit());
