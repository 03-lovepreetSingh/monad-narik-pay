import { Router } from "express";
import { db } from "../db/client";
import { subscriptions, merchants } from "../db/schema";
import { authMiddleware } from "../middleware/auth";
import { eq, and, inArray } from "drizzle-orm";
import { ethers } from "ethers";

const router = Router();

// POST /api/subscriptions
router.post("/", authMiddleware, async (req: any, res) => {
  const { amountPerPeriod, intervalSeconds, label, maxTotal, token } = req.body;
  const merchant = req.merchant;

  try {
    const authId = ethers.id(`${merchant.id}-${Date.now()}`);
    const nextDue = new Date(); // Immediate first payment usually, but here we set to now
    
    const [subscription] = await db.insert(subscriptions).values({
      authId,
      merchantId: merchant.id,
      amountPerPeriod: amountPerPeriod.toString(),
      intervalSeconds: parseInt(intervalSeconds),
      maxTotal: maxTotal || (parseFloat(amountPerPeriod) * 12).toString(), // Default 12 periods
      tokenAddress: token || "0x0000000000000000000000000000000000000000",
      nextDue,
      status: "pending",
      label: label || "Subscription Plan"
    }).returning();

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const checkoutUrl = `${frontendUrl}/pay/subscribe/${subscription.id}`;

    res.json({ sessionId: subscription.id, checkoutUrl, authId });
  } catch (error: any) {
    console.error("Create subscription error:", error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/subscriptions/confirm (Public - called by payer)
router.post("/confirm", async (req: any, res) => {
  const { authId, merchantId, payerAddress, signature, amountPerPeriod, intervalSeconds, maxTotal, token } = req.body;

  try {
    const nextDue = new Date();
    nextDue.setSeconds(nextDue.getSeconds() + parseInt(intervalSeconds));

    const [subscription] = await db.insert(subscriptions).values({
      authId,
      merchantId,
      payerAddress,
      amountPerPeriod,
      intervalSeconds: parseInt(intervalSeconds),
      maxTotal,
      tokenAddress: token,
      nextDue,
      status: "active",
    }).returning();

    res.json({ subscriptionId: subscription.id, authId, status: "active" });
  } catch (error: any) {
    console.error("Confirm subscription error:", error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/subscriptions (Protected - List for merchant)
router.get("/", authMiddleware, async (req: any, res) => {
  const merchant = req.merchant;
  try {
    const subs = await db.select().from(subscriptions).where(
      and(
        eq(subscriptions.merchantId, merchant.id), 
        inArray(subscriptions.status, ["active", "pending"])
      )
    );
    res.json(subs);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch subscriptions" });
  }
});

// GET /api/subscriptions/detail/:id (Public - for checkout)
router.get("/detail/:id", async (req, res) => {
  try {
    const [sub] = await db.select({
      id: subscriptions.id,
      authId: subscriptions.authId,
      merchantId: subscriptions.merchantId,
      payerAddress: subscriptions.payerAddress,
      amountPerPeriod: subscriptions.amountPerPeriod,
      intervalSeconds: subscriptions.intervalSeconds,
      maxTotal: subscriptions.maxTotal,
      tokenAddress: subscriptions.tokenAddress,
      status: subscriptions.status,
      label: subscriptions.label,
      merchantName: merchants.name,
      merchantWallet: merchants.walletAddress
    })
    .from(subscriptions)
    .innerJoin(merchants, eq(subscriptions.merchantId, merchants.id))
    .where(eq(subscriptions.id, req.params.id as any));

    if (!sub) return res.status(404).json({ error: "Subscription not found" });
    res.json(sub);
  } catch (error) {
    console.error("Fetch sub detail error:", error);
    res.status(500).json({ error: "Failed to fetch subscription" });
  }
});

// DELETE /api/subscriptions/:authId
router.delete("/:authId", authMiddleware, async (req, res) => {
  try {
    await db.update(subscriptions)
      .set({ status: "revoked" })
      .where(eq(subscriptions.authId, req.params.authId as any));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to revoke subscription" });
  }
});

export default router;
