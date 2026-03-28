import { db } from "./src/db/client";
import { subscriptions } from "./src/db/schema";
import { eq } from "drizzle-orm";
import * as dotenv from "dotenv";
dotenv.config();

async function check() {
    const all = await db.select().from(subscriptions);
    console.log("Current Subscriptions:");
    all.forEach(s => {
        console.log(`- ID: ${s.id}`);
        console.log(`  Label: ${s.label}`);
        console.log(`  AuthId: ${s.authId}`);
        console.log(`  Status: ${s.status}`);
        console.log(`  Next Due: ${s.nextDue}`);
        console.log(`  Interval: ${s.intervalSeconds}s`);
        console.log(`  Payer: ${s.payerAddress}`);
        console.log("-------------------");
    });
    process.exit(0);
}

check();
