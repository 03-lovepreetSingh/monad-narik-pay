import { Router } from "express";
import { deliverWebhook } from "../services/delivery";
import { authMiddleware } from "../middleware/auth";

const router = Router();

// POST /api/webhooks/test
router.post("/test", authMiddleware, async (req: any, res) => {
  const merchant = req.merchant;
  try {
    await deliverWebhook(merchant.id, "test.webhook", { message: "This is a test webhook" });
    res.json({ success: true, message: "Webhook triggered" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
