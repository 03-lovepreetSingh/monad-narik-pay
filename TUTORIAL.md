# NARIK PAY - Step-by-Step Tutorial & Diagnosis

This tutorial guides you through the full lifecycle of using NARIK PAY, from merchant setup to customer payment.

## 🏁 Active & Working Pages

1.  **Landing Page (`/`)**: [http://localhost:3000](http://localhost:3000)
    -   **Status**: ✅ Working.
    -   **Purpose**: Professional introduction and entry point to the dashboard.
2.  **Payments Dashboard (`/payments`)**: [http://localhost:3000/payments](http://localhost:3000/payments)
    -   **Status**: ✅ Working.
    -   **Purpose**: Real-time list of one-time transactions.
3.  **Subscriptions Dashboard (`/subscriptions`)**: [http://localhost:3000/subscriptions](http://localhost:3000/subscriptions)
    -   **Status**: ✅ Working.
    -   **Purpose**: Overview of active recurring autopay authorizations.
4.  **Settings (`/settings`)**: [http://localhost:3000/settings](http://localhost:3000/settings)
    -   **Status**: ✅ Working.
    -   **Purpose**: Retrieve your **Merchant ID** and **API Key**.
5.  **Checkout Page (`/pay/[sessionId]`)**:
    -   **Status**: ✅ Working.
    -   **Purpose**: Where customers connect their wallet and confirm one-time payments.
6.  **Subscription Auth Page (`/pay/subscribe/[authId]`)**:
    -   **Status**: ✅ Working.
    -   **Purpose**: Where customers sign the recurring payment authorization.

---

## 🚀 Step-by-Step Usage Guide

### Step 1: Initialize the Application
Ensure both backend and dashboard are running:
- **Backend**: `cd backend && npm run start` (Running on port 3001)
- **Dashboard**: `cd dashboard && npm run dev` (Running on port 3000)

### Step 2: Access the Merchant Dashboard
1. Go to [http://localhost:3000](http://localhost:3000).
2. Click **Launch Dashboard**.
3. **Connect Wallet**: Click the top-right button. It will now show your **PFP**, **Address**, and **Balance**.
4. Go to **Settings** and note your credentials:
   - **Merchant ID**: `550e8400-e29b-41d4-a716-446655440000`
   - **API Key**: `test-key`

### Step 3: Create a Payment Session (Integration)
Simulate a merchant creating a session using the SDK:
```bash
# In a new terminal
cd backend
npx ts-node test-e2e.ts
```
The script will log a `checkoutUrl` (e.g., `http://localhost:3000/pay/...`).

### Step 4: Complete the Checkout (User Action)
1. Open the **checkoutUrl** in your browser.
2. Connect your wallet as a "Customer".
3. Click **Confirm Payment**.
4. Once the transaction is confirmed on Monad Testnet, you will be redirected to the success page.

### Step 5: Verify in Dashboard
1. Return to the **Payments** tab in the dashboard.
2. You will see the new transaction listed with its status (Pending -> Confirmed).

### Step 6: Recurring Autopay (Advanced)
1. Use the SDK to create a **Subscription Session**.
2. Open the subscription checkout link.
3. **Sign Authorization**: The user signs a one-time message (EIP-712).
4. **Backend Automation**: The backend `KeeperService` will monitor the schedule and trigger `executePayment()` on-chain automatically when due.

---

## 🛠️ Technical Diagnosis
- **Authentication**: Secured via `x-api-key`. Resolved UUID and header mismatches.
- **Database**: Neon Postgres tables are synchronized. Seeding is successful.
- **Smart Contracts**: Live on Monad Testnet. Verified direct transfer logic and protocol fees.
- **Wallet Connectivity**: RainbowKit configured with valid `projectId` and `monadTestnet` chain.
