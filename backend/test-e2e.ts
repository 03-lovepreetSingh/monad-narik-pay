import axios from "axios";
import { ethers } from "ethers";
import * as dotenv from "dotenv";

dotenv.config();

const API_BASE = "http://127.0.0.1:3001";
const MERCHANT_ID = "550e8400-e29b-41d4-a716-446655440000";
const API_KEY = "test-key";

async function testFlow() {
  console.log("🚀 Starting E2E Integration Test...");

  // 1. Create Payment Session
  console.log("\n📦 1. Creating Payment Session...");
  const sessionResp = await axios.post(`${API_BASE}/api/sessions`, {
    merchantId: MERCHANT_ID,
    amount: "10.50",
    token: "USDC",
    label: "Test Order #1"
  }, { headers: { "x-api-key": API_KEY, "x-merchant-id": MERCHANT_ID } });
  
  const sessionId = sessionResp.data.sessionId;
  console.log(`✅ Session Created: ${sessionId}`);

  // 2. Create Subscription Authorization
  console.log("\n🔄 2. Creating Subscription Authorization...");
  const subResp = await axios.post(`${API_BASE}/api/subscriptions`, {
    merchantId: MERCHANT_ID,
    amountPerPeriod: "29.99",
    token: "0x27B40C9C374792a07A940d65aF24921d95f3530d", // Mock USDC
    intervalDays: "30",
    maxTotal: "1000.00",
    expiryDays: "365"
  }, { headers: { "x-api-key": API_KEY, "x-merchant-id": MERCHANT_ID } });

  const authId = subResp.data.authId;
  console.log(`✅ Authorization Created: ${authId}`);

  // 3. Confirm Subscription (Simulating wallet signature)
  console.log("\n✍️ 3. Confirming Subscription...");
  const confirmResp = await axios.post(`${API_BASE}/api/subscriptions/confirm`, {
    merchantId: MERCHANT_ID,
    authId: authId,
    amountPerPeriod: "29.99",
    intervalDays: "30",
    maxTotal: "1000.00",
    token: "0x27B40C9C374792a07A940d65aF24921d95f3530d",
    payerAddress: "0x7258a748482680F16c1aFd86117c573CfB931cFe",
    signature: "0xTEST_SIG" 
  }, { headers: { "x-api-key": API_KEY, "x-merchant-id": MERCHANT_ID } });

  console.log(`✅ Subscription Confirmed: ${confirmResp.data.subscriptionId}`);

  // 4. Test Webhook Delivery (Mock)
  console.log("\n🔗 4. Testing Webhook Delivery...");
  const webhookResp = await axios.post(`${API_BASE}/api/webhooks/test`, {
    merchantId: MERCHANT_ID,
  }, { headers: { "x-api-key": API_KEY, "x-merchant-id": MERCHANT_ID } });
  
  console.log(`✅ Webhook status: ${webhookResp.status}`);

  console.log("\n✨ E2E Flow Logic Verified (Mocked Web3 Calls)");
}

testFlow().catch(console.error);
