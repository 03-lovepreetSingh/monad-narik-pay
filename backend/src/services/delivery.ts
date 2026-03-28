import axios from "axios";
import crypto from "crypto";
import { db } from "../db/client";
import { webhookLogs, merchants } from "../db/schema";
import { eq } from "drizzle-orm";

export const deliverWebhook = async (merchantId: string, eventType: string, payload: any) => {
    try {
        const [merchant] = await db.select().from(merchants).where(eq(merchants.id, merchantId));
        if (!merchant || !merchant.webhookUrl) return;

        // Insert log
        const [log] = await db.insert(webhookLogs).values({
            merchantId,
            eventType,
            payload,
            delivered: false,
            attempts: 0
        }).returning();

        const signature = crypto
            .createHmac("sha256", process.env.API_SECRET!)
            .update(JSON.stringify(payload))
            .digest("hex");

        const send = async (retries = 3) => {
            try {
                await axios.post(merchant.webhookUrl!, payload, {
                    headers: {
                        "Content-Type": "application/json",
                        "X-NarikPay-Signature": signature
                    },
                    timeout: 5000
                });

                await db.update(webhookLogs)
                    .set({ delivered: true, lastAttempt: new Date(), attempts: log.attempts! + 1 })
                    .where(eq(webhookLogs.id, log.id));
                
                console.log(`Webhook delivered: ${eventType} to ${merchant.webhookUrl}`);
            } catch (error) {
                console.error(`Webhook delivery failed: ${merchant.webhookUrl}`, error);
                if (retries > 0) {
                    const delays = [5000, 30000, 120000];
                    setTimeout(() => send(retries - 1), delays[3 - retries]);
                } else {
                    await db.update(webhookLogs)
                        .set({ lastAttempt: new Date(), attempts: log.attempts! + (3-retries) })
                        .where(eq(webhookLogs.id, log.id));
                }
            }
        };

        await send();
    } catch (error) {
        console.error("Error in deliverWebhook:", error);
    }
};
