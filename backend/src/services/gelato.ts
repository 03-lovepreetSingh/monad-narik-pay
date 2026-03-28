import { db } from "../db/client";
import { subscriptions, payments } from "../db/schema";
import { and, eq, lte } from "drizzle-orm";
import { ethers } from "ethers";

/**
 * Gelato resolver logic:
 * Checks database for overdue subscriptions.
 * Returns { canExec: boolean, execData: string }
 */
export async function gelatoResolver() {
  const now = new Date();
  
  // Find subscriptions that are due AND active
  const overdue = await db.select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.status, "active"),
        lte(subscriptions.nextDue, now)
      )
    )
    .limit(1);

  if (overdue.length === 0) {
    return { canExec: false, execData: "0x" };
  }

  const sub = overdue[0];
  
  // ABI for executePayment(bytes32 authId)
  const iface = new ethers.Interface([
    "function executePayment(bytes32 authId)"
  ]);
  
  const execData = iface.encodeFunctionData("executePayment", [sub.authId]);

  return {
    canExec: true,
    execData
  };
}
