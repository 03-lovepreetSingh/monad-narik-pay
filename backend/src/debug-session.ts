import { db } from "./db/client";
import { paymentSessions, merchants } from "./db/schema";
import { eq } from "drizzle-orm";

async function debugSession() {
  const sessionId = "653632bd-9311-4619-91ff-f8e960b0e5d9";
  console.log(`Debugging session: ${sessionId}`);
  
  try {
    const [session] = await db.select()
      .from(paymentSessions)
      .where(eq(paymentSessions.id, sessionId as any));
    
    if (!session) {
      console.log("Session not found in DB.");
      return;
    }
    console.log("Session found:", JSON.stringify(session, null, 2));

    const [merchant] = await db.select()
      .from(merchants)
      .where(eq(merchants.id, session.merchantId));
    
    if (!merchant) {
      console.log("Merchant NOT found for this session!");
    } else {
      console.log("Merchant found:", JSON.stringify(merchant, null, 2));
    }
  } catch (err) {
    console.error("Debug error:", err);
  }
  process.exit(0);
}

debugSession();
