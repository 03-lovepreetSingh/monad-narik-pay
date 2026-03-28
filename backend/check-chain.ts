import { subscriptionManager, provider } from "./src/services/chain";
import { db } from "./src/db/client";
import { subscriptions } from "./src/db/schema";
import { eq, desc } from "drizzle-orm";
import { ethers } from "ethers";
import * as dotenv from "dotenv";
dotenv.config();

async function check() {
    const [s] = await db.select().from(subscriptions).orderBy(desc(subscriptions.createdAt)).limit(1);
    if (!s) { console.log("No subs found"); process.exit(0); }

    console.log(`Analyzing Sub: ${s.id}`);
    console.log(`AuthId: ${s.authId}`);
    
    try {
        const auth = await (subscriptionManager as any).authorizations(s.authId);
        console.log("On-chain Data:");
        console.log(`  Payer: ${auth.payer}`);
        console.log(`  Active: ${auth.active}`);
        console.log(`  Native Balance: ${ethers.formatEther(auth.nativeBalance)} MON`);
        console.log(`  Amount Per Period: ${ethers.formatEther(auth.amountPerPeriod)} MON`);
        console.log(`  Interval: ${auth.intervalSeconds.toString()}s`);
        console.log(`  Last Executed: ${auth.lastExecuted.toString()}`);
        
        const can = await (subscriptionManager as any).canExecute(s.authId);
        console.log(`  canExecute() returns: ${can}`);

        const now = Math.floor(Date.now() / 1000);
        const timeCheck = (Number(auth.lastExecuted) === 0 || now >= Number(auth.lastExecuted) + Number(auth.intervalSeconds));
        console.log(`  Time Check: ${timeCheck} (Now: ${now}, Next possible: ${Number(auth.lastExecuted) + Number(auth.intervalSeconds)})`);
        
    } catch (e) {
        console.error("Diagnostic failed:", e);
    }
    process.exit(0);
}

check();
