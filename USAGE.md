# NARIK PAY - Usage Guide

This guide explains how to set up, deploy, and use the NARIK PAY payment gateway on the Monad Testnet.

## 1. Environment Setup

Each module requires its own `.env` file. You can find template examples in each directory.

### Backend (`backend/.env`)
```env
PORT=3001
DATABASE_URL=postgres://... (Neon Postgres URL)
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
PRIVATE_KEY=0x... (Deployer/Admin Key)
GATEWAY_ADDRESS=0xfC6b4044F776F8E0261b30118D1A63bE2EF01760
SUBSCRIPTION_MANAGER_ADDRESS=0x9297cD9B7545A441D57550a4720CbA4Cf46aae72
TREASURY_ADDRESS=0x... (Address to receive fees)
WEBHOOK_SECRET=your_webhook_secret_here
```

### Contracts (`contracts/.env`)
```env
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
PRIVATE_KEY=0x... (Deployer Key)
```

## 2. Deploying Smart Contracts

1. Navigate to the contracts directory:
   ```bash
   cd contracts
   npm install
   ```
2. Compile and deploy:
   ```bash
   npx hardhat run scripts/deploy.ts --network monadTestnet
   ```
3. Copy the deployed addresses into your backend and dashboard `.env` files.

## 3. Starting the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   npm install
   ```
2. Push the database schema:
   ```bash
   npx drizzle-kit push
   ```
3. Seed a test merchant (optional but recommended for testing):
   ```bash
   npx ts-node seed-test.ts
   ```
4. Start the server:
   ```bash
   npm run start
   ```

## 4. Merchant Dashboard

1. Navigate to the dashboard directory:
   ```bash
   cd dashboard
   npm install
   npm run dev
   ```
2. Open `http://localhost:3000` to access the merchant portal.
3. **API Keys**: Found under Settings. Use these to integrate the SDK.
4. **Payment Links**: Generate one-time payment links from the "Payments" tab.

## 5. Integrating the SDK

Inject the NARIK PAY client into your frontend:

```typescript
import { NarikPay } from 'narikpay-sdk';

const narik = new NarikPay({
  merchantId: 'your-merchant-id',
  apiKey: 'your-api-key'
});

// Create a payment session
const session = await narik.createPaymentSession({
  amount: '10.50',
  token: 'USDC',
  label: 'Order #123'
});

window.location.href = session.checkoutUrl;
```

## 6. Recurring Payments (Autopay)

1. Users sign a one-time "Subscription Authorization" on the checkout page.
2. The backend records this authorization.
3. Every interval (e.g., 30 days), the **Gelato Keeper** or the backend monitor triggers `executePayment()`.
4. Ensure the `SubscriptionManager` contract has enough GAS for the Gelato resolver to function.

## 7. Running E2E Tests

To verify the entire flow (Backend + DB + Mock Web3):

```bash
cd backend
npx ts-node test-e2e.ts
```

This script simulates creating a session, authorizing a subscription, and triggering a webhook.
