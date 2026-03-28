import { paymentGateway, subscriptionManager, provider, MOCK_USDC, MOCK_USDT } from "./chain";
import { db } from "../db/client";
import { paymentSessions, subscriptions, payments, merchants } from "../db/schema";
import { eq, and } from "drizzle-orm";
import { deliverWebhook } from "./delivery";

export const startEventListener = () => {
    console.log("Starting contract event polling...");

    let lastBlock = 0;

    const poll = async () => {
        try {
            const currentBlock = await provider.getBlockNumber();
            if (lastBlock === 0) {
                lastBlock = currentBlock - 100; // Start from recent past
            }
            if (currentBlock <= lastBlock) return;

            // Fetch events in range
            const filter = {
                fromBlock: lastBlock + 1,
                toBlock: currentBlock
            };

            // PaymentGateway events
            const gatewayLogs = await paymentGateway.queryFilter("PaymentReceived", filter.fromBlock, filter.toBlock);
            for (const log of gatewayLogs) {
                const [merchantAddr, payer, amount, token, timestamp] = (log as any).args;
                const tokenSymbol = token === "0x0000000000000000000000000000000000000000" ? "MONAD" : (token === MOCK_USDC ? "USDC" : "USDT");
                console.log(`PaymentReceived: ${merchantAddr}, ${payer}, ${amount} ${tokenSymbol}`);

                const [merchant] = await db.select().from(merchants).where(eq(merchants.walletAddress, merchantAddr));
                if (merchant) {
                    const [session] = await db.select().from(paymentSessions)
                        .where(and(
                            eq(paymentSessions.merchantId, merchant.id), 
                            eq(paymentSessions.status, "pending"),
                            eq(paymentSessions.token, tokenSymbol)
                        ))
                        .limit(1);
                    if (session) {
                        await db.update(paymentSessions)
                            .set({ status: "confirmed", txHash: log.transactionHash, paidAt: new Date() })
                            .where(eq(paymentSessions.id, session.id));
                        await deliverWebhook(merchant.id, "payment.confirmed", { 
                            sessionId: session.id, amount: amount.toString(), token, txHash: log.transactionHash 
                        });
                    }
                }
            }

            // SubscriptionManager events
            const authLogs = await subscriptionManager.queryFilter("AuthorizationCreated", filter.fromBlock, filter.toBlock);
            for (const log of authLogs) {
                const [authId, payer, merchant, amount, interval] = (log as any).args;
                console.log(`AuthorizationCreated: ${authId}, payer: ${payer}`);
                const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.authId, authId));
                if (sub && sub.status === "pending") {
                    const nextDue = new Date();
                    // First payment is theoretically due now, but we'll set it to now + 30s to give keeper time to pick up 
                    // or just set to now
                    await db.update(subscriptions)
                        .set({ 
                            status: "active", 
                            payerAddress: payer,
                            nextDue: new Date() // Set to now to trigger first payment ASAP
                        })
                        .where(eq(subscriptions.id, sub.id));
                }
            }

            const managerLogs = await subscriptionManager.queryFilter("PaymentExecuted", filter.fromBlock, filter.toBlock);
            for (const log of managerLogs) {
                const [authId, amount, timestamp] = (log as any).args;
                console.log(`PaymentExecuted: ${authId}, ${amount}`);
                const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.authId, authId));
                if (sub) {
                    await db.insert(payments).values({
                        subscriptionId: sub.id,
                        amount: amount.toString(),
                        txHash: log.transactionHash,
                        status: "confirmed"
                    });
                    const nextDue = new Date();
                    nextDue.setSeconds(nextDue.getSeconds() + sub.intervalSeconds);
                    await db.update(subscriptions)
                        .set({ 
                            totalPaid: (parseFloat(sub.totalPaid || "0") + parseFloat(amount.toString())).toString(),
                            nextDue 
                        })
                        .where(eq(subscriptions.id, sub.id));
                    await deliverWebhook(sub.merchantId!, "subscription.payment", {
                        authId, amount: amount.toString(), txHash: log.transactionHash, nextDue
                    });
                }
            }

            lastBlock = currentBlock;
        } catch (error) {
            console.error("Polling error:", error);
        }
    };

    setInterval(poll, 20000); // Poll every 20s
};
