import type { Settings } from "@/db/schema";

export type ChargeResult =
  | { ok: true; paymentUrl: string; invoiceId?: string }
  | { ok: false; error: string };

export type VerifyResult = {
  status: "COMPLETED" | "PENDING" | "ERROR";
  transactionId?: string;
  paymentMethod?: string;
  amount?: string;
  senderNumber?: string;
};

function normalizeBase(url: string): string {
  return url.replace(/\/+$/, "");
}

export const paymentService = {
  isConfigured(settings: Settings): boolean {
    return Boolean(
      settings.cashPaymentEnabled || settings.bkashEnabled || settings.nagadEnabled || settings.rocketEnabled,
    );
  },

  /** Manual payments do not use a gateway. */
  async createCharge(
    settings: Settings,
    params: {
      fullName: string;
      email: string;
      amount: number;
      orderId: number;
      redirectUrl: string;
      cancelUrl: string;
      webhookUrl: string;
    },
  ): Promise<ChargeResult> {
    return { ok: false, error: "Manual payment is enabled; no gateway checkout is required." };
  },

  /** Manual payments are verified by admin staff. */
  async verify(_settings: Settings, _invoiceId: string): Promise<VerifyResult> {
    return { status: "ERROR" };
  },
};
