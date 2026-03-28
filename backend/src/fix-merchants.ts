import { db } from "./db/client";
import { merchants } from "./db/schema";
import { sql } from "drizzle-orm";

async function fixMerchants() {
  console.log("Fixing merchants with missing wallet addresses...");
  const defaultWallet = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"; // Hardhat #1 / Treasury fallback
  
  const result = await db.update(merchants)
    .set({ walletAddress: defaultWallet })
    .where(sql`${merchants.walletAddress} IS NULL OR ${merchants.walletAddress} = '' OR ${merchants.walletAddress} = 'undefined'`);
  
  console.log("Update completed.");
  process.exit(0);
}

fixMerchants();
