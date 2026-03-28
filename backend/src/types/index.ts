export interface Merchant {
    id: string;
    walletAddress: string;
    apiKey: string;
    webhookUrl?: string;
    createdAt?: Date;
}

export interface PaymentSession {
    id: string;
    merchantId: string;
    amount: string;
    token: string;
    label?: string;
    status: string;
    txHash?: string;
    paidAt?: Date;
    createdAt?: Date;
}

export interface Subscription {
    id: string;
    authId: string;
    merchantId: string;
    payerAddress: string;
    amountPerPeriod: string;
    intervalSeconds: number;
    maxTotal: string;
    totalPaid?: string;
    nextDue?: Date;
    tokenAddress: string;
    status: string;
    createdAt?: Date;
}
