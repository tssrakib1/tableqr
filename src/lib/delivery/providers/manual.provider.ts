import type { DeliveryJobStatus } from "@/lib/repositories/delivery.repository";
import type { DeliveryProvider, DeliveryProviderResult } from "@/lib/delivery/providers";

export class ManualProvider implements DeliveryProvider {
  async authenticate(): Promise<DeliveryProviderResult> {
    return { ok: true, message: "Manual provider does not require authentication." };
  }

  async testConnection(): Promise<DeliveryProviderResult> {
    return { ok: true, message: "Manual provider does not require an external connection." };
  }

  async createDelivery(payload: {
    orderId: number;
    orderNumber: number;
    customerName: string;
    customerPhone: string;
    address: string;
    total: number;
    notes?: string | null;
  }): Promise<DeliveryProviderResult> {
    return {
      ok: true,
      riderName: "Manual rider",
      riderPhone: "",
      message: "Manual delivery will be handled by the restaurant team.",
    };
  }

  async requestDelivery(payload: {
    orderId: number;
    orderNumber: number;
    customerName: string;
    customerPhone: string;
    address: string;
    total: number;
    notes?: string | null;
  }): Promise<DeliveryProviderResult> {
    return this.createDelivery(payload);
  }

  async getStatus(payload: {
    providerJobId: string;
    currentStatus: DeliveryJobStatus;
  }): Promise<DeliveryProviderResult> {
    return { ok: true, message: "Manual delivery status is managed manually in the admin dashboard." };
  }

  async refreshStatus(payload: {
    providerJobId: string;
    currentStatus: DeliveryJobStatus;
  }): Promise<DeliveryProviderResult> {
    return this.getStatus(payload);
  }

  async cancelDelivery(payload: { providerJobId: string }): Promise<DeliveryProviderResult> {
    return { ok: true, message: "Manual delivery cancellation is managed by the admin." };
  }

  async verifyWebhook(request: Request): Promise<DeliveryProviderResult> {
    return { ok: false, error: "Manual provider does not support webhooks." };
  }

  async normalizeStatus(payload: {
    providerStatus: string;
    currentStatus?: DeliveryJobStatus;
  }): Promise<DeliveryProviderResult> {
    return { ok: true, status: payload.currentStatus ?? "requested" };
  }
}
