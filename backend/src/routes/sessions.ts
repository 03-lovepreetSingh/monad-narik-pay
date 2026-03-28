import { Router } from "express";
import { db } from "../db/client";
import { paymentSessions, merchants } from "../db/schema";
import { authMiddleware } from "../middleware/auth";
import { eq } from "drizzle-orm";

const router = Router();

// POST /api/sessions
router.post("/", authMiddleware, async (req: any, res) => {
  const { amount, token, label } = req.body;
  const merchant = req.merchant;

  if (!['MONAD', 'USDC', 'USDT'].includes(token)) {
    return res.status(400).json({ error: "Invalid token. Supported: MONAD, USDC, USDT" });
  }

  try {
    const [session] = await db.insert(paymentSessions).values({
      merchantId: merchant.id,
      amount,
      token,
      label,
      status: "pending",
    }).returning();

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const deeplink = `monadpay://send?to=${merchant.walletAddress}&amount=${amount}&token=${token}&ref=${session.id}`;
    const checkoutUrl = `${frontendUrl}/pay/${session.id}`;

    res.json({ sessionId: session.id, checkoutUrl, deeplink });
  } catch (error) {
    res.status(500).json({ error: "Failed to create session" });
  }
});

// GET /api/sessions (List sessions for merchant)
router.get("/", authMiddleware, async (req: any, res) => {
  const merchant = req.merchant;
  try {
    const sessions = await db.select().from(paymentSessions)
      .where(eq(paymentSessions.merchantId, merchant.id));
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

// GET /api/sessions/:id (Public session info for checkout)
router.get("/:id", async (req, res) => {
  try {
    const [session] = await db.select({
      id: paymentSessions.id,
      merchantId: paymentSessions.merchantId,
      amount: paymentSessions.amount,
      token: paymentSessions.token,
      label: paymentSessions.label,
      status: paymentSessions.status,
      merchantWallet: merchants.walletAddress,
      merchantName: merchants.name
    })
    .from(paymentSessions)
    .innerJoin(merchants, eq(paymentSessions.merchantId, merchants.id))
    .where(eq(paymentSessions.id, req.params.id as any));

    if (!session) return res.status(404).json({ error: "Session not found" });
    if (!session.merchantWallet) {
      return res.status(400).json({ 
        error: "Merchant configuration incomplete", 
        message: "This merchant has not set up a settlement wallet yet." 
      });
    }
    res.json(session);
  } catch (error) {
    console.error("Fetch session detail error:", error);
    res.status(500).json({ error: "Failed to fetch session" });
  }
});

export default router;
