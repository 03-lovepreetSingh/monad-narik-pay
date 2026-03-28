# NarikPay Build Plan

Comprehensive implementation blueprint capturing repo requirements, architectural guidance, and environment variable references. Use this as the master checklist while building the monorepo.

## 1. Project Context
- NarikPay is a non-custodial Web3 payment gateway on the Monad EVM supporting recurring autopay.
- Merchants integrate a JS SDK to accept USDC/USDT; users authorize once, Gelato keeper triggers scheduled executions via `executePayment()`.
- Funds always transfer directly wallet-to-wallet; contracts never custody user assets.
- Key enforcement rules:
  1. Contracts never hold funds.
  2. `executePayment()` validates all preconditions before transfers.
  3. Functions touching funds are protected by reentrancy guards.
  4. SDK never stores private keys or signs txns.
  5. Backend validates `merchantId` + `apiKey` on every request.
  6. Dashboard reads from PostgreSQL only, never RPCs directly.
- Protocol fee: 0.5% routed to `TREASURY_WALLET` on every payment (one-time & recurring).
- Monad testnet (chainId 10143, RPC https://testnet-rpc.monad.xyz) is target network.
- Repo structure:
  - `contracts/` Hardhat + Solidity
  - `backend/` Express + TypeScript + Drizzle ORM
  - `sdk/` TypeScript npm package (tsup bundle)
  - `dashboard/` Next.js 14 App Router + Tailwind + wagmi/RainbowKit
  - `gelato/` resolver + register scripts
  - `e2e/` end-to-end test harness

## 2. Phase Breakdown
1. **Contracts**: Implement `PaymentGateway.sol`, `SubscriptionManager.sol`, `mocks/MockERC20.sol`; configure Hardhat (0.8.20, optimizer 200, Monad network), create deploy script writing `deployments/monad-testnet.json`, add tests for gateway & subscriptions covering happy paths and failure cases.
2. **Backend**: TypeScript Express server using Drizzle ORM (Neon Postgres). Structure includes middleware (`auth`, `errors`), routes (`sessions`, `subscriptions`, `webhooks`), services (`chain`, `events`, `keeper`, `delivery`), and PG client. Implement EIP-712 payload generation, webhook queue with retry logic, and event listeners updating DB + logs. Compile with `tsc --noEmit`.
3. **SDK**: `narikpay-sdk` TypeScript package with `NarikPay` client, EIP-712 builder, QR generator (using `qrcode`), and typed exports. Build via `tsup` to CJS+ESM with d.ts output.
4. **Dashboard**: Next.js 14 App Router + Tailwind design system + wagmi with RainbowKit for wallet flow. Build pages (`login`, `dashboard`, `payment-links`, `subscriptions`, `settings`, `onboarding`, `pay/[id]`, `subscribe/[id]`) using provided UI spec and mock data. All API requests go through `lib/api.ts` hitting `NEXT_PUBLIC_API_URL`. Use `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` for wagmi config. Ensure `npm run build` passes.
5. **Gelato**: Add `gelato/resolver.ts`, `gelato/register.ts`, and documentation. Resolver queries `SubscriptionManager.canExecute`; register script uses `@gelatonetwork/automate-sdk` for manual task creation.
6. **E2E**: `e2e/test.ts` executing full one-time + subscription + revoke flow via backend APIs and direct contract calls using test wallet. Logs PASS/FAIL per test; uses env-configured credentials.
7. **Final QA**: Update `.env.example`, expand root `README.md`, ensure no TypeScript errors, no Solidity warnings, async funcs guarded, and commands succeed (`hardhat test`, backend `tsc --noEmit`, sdk `tsup`, dashboard `npm run build`).

## 3. Environment Variables
Documented placeholders for all services (populate values in local `.env` files; never commit secrets):

| Variable | Description |
| --- | --- |
| `MONAD_RPC_URL` | Monad testnet RPC endpoint (e.g., https://testnet-rpc.monad.xyz). |
| `PRIVATE_KEY` | Deployer wallet private key for Hardhat deployment. |
| `TREASURY_WALLET` | Protocol fee recipient address. |
| `PAYMENT_GATEWAY_ADDR` | Deployed PaymentGateway contract address (filled post-deploy). |
| `SUBSCRIPTION_MANAGER_ADDR` | Deployed SubscriptionManager contract address. |
| `GELATO_API_KEY` | Gelato Automate API key for task registration. |
| `DATABASE_URL` | Neon Postgres connection string (Drizzle + backend). |
| `API_SECRET` | Backend webhook signing secret. |
| `MONAD_USDC_ADDR` | Mock USDC token address on Monad (set after deployment). |
| `MONAD_USDT_ADDR` | Mock USDT token address on Monad. |
| `NEXT_PUBLIC_API_URL` | Backend base URL for dashboard + SDK (e.g., http://localhost:3001). |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | WalletConnect project ID for RainbowKit/wagmi. |
| `SDK_API_BASE` | Optional override for SDK API base (defaults to prod). |
| `TEST_PRIVATE_KEY` | Wallet used by e2e script for payments/subscriptions. |
| `TEST_MERCHANT_WALLET` | Merchant address used during e2e flows. |
| `TEST_MERCHANT_ID` | Merchant UUID for e2e tests. |
| `TEST_API_KEY` | API key matching test merchant. |
| `API_BASE_URL` | Backend endpoint for e2e script (default http://localhost:3001). |

> **Note:** Keep actual secret values (wallet keys, DB URL, API keys) in `.env` only. Do not commit sensitive data to git.

## 4. Command Checklist
- Contracts: `cd contracts && npx hardhat test`
- Backend: `cd backend && npx tsc --noEmit`
- SDK: `cd sdk && npx tsup`
- Dashboard: `cd dashboard && npm run build`
- E2E: `cd e2e && ts-node test.ts`

## 5. Deliverables
- Fully implemented contracts, backend API, SDK, dashboard, gelato scripts, and e2e tests.
- `.env.example` covering all variables above.
- Root `README.md` with overview, setup, deployment, and testing instructions.
- Clean git status ready for review/commit.

Use this plan as the authoritative reference while executing the build.
