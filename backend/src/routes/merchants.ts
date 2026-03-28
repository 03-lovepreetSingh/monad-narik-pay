import { Router } from "express";
import { db } from "../db/client";
import { merchants } from "../db/schema";
import { eq } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";

const router = Router();

// GET /api/merchants/me
router.get("/me", async (req: any, res) => {
  try {
    // For MVP bootstrapping: return the test merchant if no headers are provided
    const apiKey = req.headers["x-api-key"] as string;
    const merchantId = req.headers["x-merchant-id"] as string;

    let query = db.select().from(merchants);
    
    if (apiKey) {
      const [m] = await query.where(eq(merchants.apiKey, apiKey));
      if (m) return res.json(m);
    }

    // Default to the first (test) merchant for now
    const [testM] = await db.select().from(merchants).where(eq(merchants.apiKey, "test-key"));
    if (!testM) return res.status(404).json({ error: "No merchants found" });
    res.json(testM);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// Actually let's just use router.patch
router.patch("/me", authMiddleware, async (req: any, res) => {
  const { webhookUrl, apiKey } = req.body;
  const merchant = req.merchant;

  try {
    const [updated] = await db.update(merchants)
      .set({ 
        webhookUrl: webhookUrl ?? merchant.webhookUrl,
        apiKey: apiKey ?? merchant.apiKey 
      })
      .where(eq(merchants.id, merchant.id))
      .returning();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update merchant" });
  }
});

// GET /api/merchants/:id
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const [merchant] = await db.select().from(merchants).where(eq(merchants.id, req.params.id as string));
    if (!merchant) return res.status(404).json({ error: "Merchant not found" });
    
    // Don't return sensitive stuff if not needed, but for settings we need the apiKey
    res.json(merchant);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch merchant" });
  }
});

export default router;
