export interface TypedData {
  domain: {
    name: string;
    version: string;
    chainId: number;
    verifyingContract: string;
  };
  types: Record<string, Array<{ name: string; type: string }>>;
  primaryType: string;
  message: Record<string, any>;
}

export function buildSubscriptionTypedData(opts: {
  authId: string;
  merchantAddress: string;
  payerAddress: string;
  token: string;
  amountPerPeriod: bigint;
  maxTotal: bigint;
  intervalSeconds: number;
  expiryTimestamp: number;
  chainId: number;
  contractAddress: string;
}): TypedData {
  return {
    domain: {
      name: "NarikPay",
      version: "1",
      chainId: opts.chainId,
      verifyingContract: opts.contractAddress,
    },
    types: {
      Authorization: [
        { name: "authId", type: "bytes32" },
        { name: "merchant", type: "address" },
        { name: "payer", type: "address" },
        { name: "token", type: "address" },
        { name: "amountPerPeriod", type: "uint256" },
        { name: "maxTotal", type: "uint256" },
        { name: "intervalSeconds", type: "uint256" },
        { name: "expiryTimestamp", type: "uint256" },
      ],
    },
    primaryType: "Authorization",
    message: {
      authId: opts.authId,
      merchant: opts.merchantAddress,
      payer: opts.payerAddress,
      token: opts.token,
      amountPerPeriod: opts.amountPerPeriod.toString(),
      maxTotal: opts.maxTotal.toString(),
      intervalSeconds: opts.intervalSeconds,
      expiryTimestamp: opts.expiryTimestamp,
    },
  };
}
