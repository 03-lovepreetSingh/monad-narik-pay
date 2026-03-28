import axios, { AxiosInstance } from "axios";
import { 
  NarikConfig, 
  PaymentOptions, 
  SessionResponse, 
  SubscriptionOptions, 
  SubscriptionConfirmOptions,
  PaymentSession,
  Subscription
} from "./types";
import { generateQR } from "./qr";

export class NarikPay {
  private api: AxiosInstance;
  private merchantId: string;

  constructor(config: NarikConfig) {
    this.merchantId = config.merchantId;
    this.api = axios.create({
      baseURL: config.apiBase || "https://api.narik.xyz",
      headers: {
        "x-api-key": config.apiKey,
        "x-merchant-id": config.merchantId,
      },
    });
  }

  async createPaymentLink(opts: PaymentOptions): Promise<SessionResponse> {
    const { data } = await this.api.post("/api/sessions", {
      ...opts,
      merchantId: this.merchantId,
    });
    const qrDataUrl = await generateQR(data.deeplink);
    return { ...data, qrDataUrl };
  }

  async createSubscription(opts: SubscriptionOptions) {
    const { data } = await this.api.post("/api/subscriptions", {
      ...opts,
      merchantId: this.merchantId,
    });
    return data; // Returns authId and params for EIP-712
  }

  async confirmSubscription(opts: SubscriptionConfirmOptions): Promise<{ subscriptionId: string; status: string }> {
    const { data } = await this.api.post("/api/subscriptions/confirm", {
      ...opts,
      merchantId: this.merchantId,
    });
    return data;
  }

  async getSubscriptions(): Promise<Subscription[]> {
    const { data } = await this.api.get(`/api/subscriptions/${this.merchantId}`);
    return data;
  }

  async cancelSubscription(authId: string): Promise<void> {
    await this.api.delete(`/api/subscriptions/${authId}`);
  }

  async getSession(sessionId: string): Promise<PaymentSession> {
    const { data } = await this.api.get(`/api/sessions/${sessionId}`);
    return data;
  }

  // Polling helper for MVP
  onPayment(sessionId: string, handler: (status: string) => void) {
    const interval = setInterval(async () => {
      try {
        const session = await this.getSession(sessionId);
        if (session.status === "confirmed") {
          handler("confirmed");
          clearInterval(interval);
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 3000);
    return () => clearInterval(interval);
  }
}
