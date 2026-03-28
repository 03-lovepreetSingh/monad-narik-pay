import { subscriptionManager, signer } from "./src/services/chain";
import { db } from "./src/db/client";
import { subscriptions } from "./src/db/schema";
import { ethers } from "ethers";
import * as dotenv from "dotenv";
dotenv.config();

async function test() {
    const all = await db.select().from(subscriptions);
    const s = all[all.length - 1]; // Latest
    console.log(`Testing Execution for: ${s.authId}`);

    try {
        const tx = await (subscriptionManager as any).connect(signer).executePayment(s.authId);
        console.log("Transaction sent!", tx.hash);
        await tx.wait();
        console.log("Transaction confirmed!");
    } catch (error: any) {
        console.error("Execution Failed!");
        if (error.data) {
            console.error("Revert data:", error.data);
        }
        console.error("Error Message:", error.message);
    }
    process.exit(0);
}

test();
