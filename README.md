# NARIK PAY

NARIK PAY is a non-custodial Web3 payment gateway built for the **Monad EVM**. It enables merchants to accept one-time payments and recurring subscriptions (autopay) in USDC/USDT without ever holding customer funds.

## 🚀 Features
- **Non-Custodial**: Funds flow directly from payer to merchant.
- **Autopay & Recurring**: Signature-based authorizations for automated scheduled payments.
- **Protocol Fee**: Built-in 0.5% protocol fee logic.
- **Merchant Dashboard**: Real-time analytics, payment link generation, and subscription management.
- **TypeScript SDK**: Easy integration for web applications.

## 🏗️ Architecture
- **Contracts**: Solidity-based payment and subscription logic on Monad Testnet.
- **Backend**: Node.js + Express API + Drizzle ORM + Neon Postgres.
- **Frontend**: Next.js 14 + Tailwind CSS v4 + RainbowKit.
- **Automation**: Integrated with Gelato for decentralized automated execution.

## 🛠️ Getting Started

### Prerequisites
- Node.js v20+
- Monad Testnet wallet with some testnet tokens.

### Installation
1. Clone the repository.
2. Install dependencies in each module: `contracts/`, `backend/`, `sdk/`, `dashboard/`.

### Deployment
For detailed setup and deployment instructions, see the [Usage Guide](USAGE.md).

1. Update `.env` files with your private keys and RPC URLs.
2. Deploy contracts: `cd contracts && npx hardhat run scripts/deploy.ts --network monadTestnet`.
3. Start backend: `cd backend && npm run start`.
4. Run dashboard: `cd dashboard && npm run dev`.

## 📄 License
MIT
