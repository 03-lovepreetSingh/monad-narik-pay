export interface NarikConfig {
  merchantId: string;
  apiKey: string;
  apiBase?: string;
}

export interface PaymentOptions {
  amount: number;
  token: "USDC" | "USDT";
  label?: string;
}

export interface SessionResponse {
  sessionId: string;
  checkoutUrl: string;
  deeplink: string;
  qrDataUrl: string;
}

export interface SubscriptionOptions {
  amountPerPeriod: number;
  intervalDays: number;
  maxTotal: number;
  expiryDays: number;
  token: "USDC" | "USDT";
  payerAddress: string;
}

export interface SubscriptionConfirmOptions {
  authId: string;
  payerAddress: string;
  signature: string;
  amountPerPeriod: number;
  intervalDays: number;
  maxTotal: number;
  token: string;
}

export interface PaymentSession {
  id: string;
  status: string;
  amount: string;
  token: string;
  txHash?: string;
  paidAt?: string;
}

export interface Subscription {
  id: string;
  authId: string;
  status: string;
  amountPerPeriod: string;
  totalPaid: string;
  nextDue: string;
}
