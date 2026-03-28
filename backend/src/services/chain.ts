import { ethers } from "ethers";
import * as dotenv from "dotenv";

dotenv.config();

export const MOCK_USDC = process.env.MOCK_USDC!;
export const MOCK_USDT = process.env.MOCK_USDT!;

const provider = new ethers.JsonRpcProvider(process.env.MONAD_RPC_URL);
const signer = new ethers.Wallet(process.env.PRIVATE_KEY!, provider);

const GATEWAY_ABI = [
    "event PaymentReceived(address indexed merchant, address indexed payer, uint256 amount, address token, uint256 timestamp)"
];

const MANAGER_ABI = [
    "function executePayment(bytes32 authId)",
    "function canExecute(bytes32 authId) view returns (bool)",
    "function authorizations(bytes32 authId) view returns (address payer, address merchant, address token, uint256 amountPerPeriod, uint256 maxTotal, uint256 totalPaid, uint256 intervalSeconds, uint256 lastExecuted, uint256 expiryTimestamp, uint256 nativeBalance, bool active)",
    "event AuthorizationCreated(bytes32 indexed authId, address indexed payer, address indexed merchant, uint256 amount, uint256 interval)",
    "event PaymentExecuted(bytes32 indexed authId, uint256 amount, uint256 timestamp)",
    "event AuthorizationRevoked(bytes32 indexed authId, address payer)"
];

export const paymentGateway = new ethers.Contract(
    process.env.PAYMENT_GATEWAY_ADDR!,
    GATEWAY_ABI,
    provider
);

export const subscriptionManager = new ethers.Contract(
    process.env.SUBSCRIPTION_MANAGER_ADDR!,
    MANAGER_ABI,
    provider
);

export { provider, signer };
