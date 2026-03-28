import { db } from "../db/client";
import { subscriptions } from "../db/schema";
import { and, eq, lte } from "drizzle-orm";
import { subscriptionManager, signer } from "./chain";

export const startKeeperMonitor = () => {
    console.log("Starting automated keeper monitor (30s interval)...");
    
    setInterval(async () => {
        try {
            const now = new Date();
            // Find active subscriptions that are due
            const overdue = await db.select().from(subscriptions).where(
                and(
                    eq(subscriptions.status, "active"),
                    lte(subscriptions.nextDue, now)
                )
            );

            if (overdue.length > 0) {
                console.log(`[KEEPER] Attempting execution for ${overdue.length} subscriptions...`);
                for (const sub of overdue) {
                    try {
                        console.log(`[KEEPER] Executing sub: ${sub.authId}`);
                        const tx = await (subscriptionManager as any).connect(signer).executePayment(sub.authId);
                        await tx.wait();
                        console.log(`[KEEPER] Success: ${sub.authId}, tx: ${tx.hash}`);
                        
                        // Note: The event listener will update the nextDue in DB
                    } catch (e: any) {
                        console.error(`[KEEPER] Failed executing ${sub.authId}:`, e.message);
                    }
                }
            }
        } catch (error) {
            console.error("Keeper monitor error:", error);
        }
    }, 20000); // Poll every 20s
};
