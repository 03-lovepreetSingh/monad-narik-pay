import { db } from "./src/db/client";
import { merchants } from "./src/db/schema";
import * as dotenv from "dotenv";

dotenv.config();

async function check() {
  console.log("Checking merchants...");
  try {
    const all = await db.select().from(merchants);
    console.log("Found merchants:", all);
  } catch (e) {
    console.error("Check error:", e);
  }
}

check().catch(console.error).finally(() => process.exit());
