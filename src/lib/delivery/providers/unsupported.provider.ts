import type { DeliveryJobStatus } from "@/lib/repositories/delivery.repository";
import type { DeliveryProvider, DeliveryProviderResult } from "@/lib/delivery/providers";

export class UnsupportedDeliveryProvider implements DeliveryProvider {
  constructor(private readonly providerName: string) {}

  async authenticate(): Promise<DeliveryProviderResult> {
    return { ok: false, error: "API documentation and credentials required." };
  }

  async testConnection(): Promise<DeliveryProviderResult> {
    return { ok: false, error: "API documentation and credentials required." };
  }

  async createDelivery(): Promise<DeliveryProviderResult> {
    return { ok: false, error: "API documentation and credentials required." };
  }

  async requestDelivery(): Promise<DeliveryProviderResult> {
    return { ok: false, error: "API documentation and credentials required." };
  }

  async getStatus(payload: { providerJobId: string; currentStatus: DeliveryJobStatus }): Promise<DeliveryProviderResult> {
    return { ok: false, error: "API documentation and credentials required." };
  }

  async refreshStatus(payload: { providerJobId: string; currentStatus: DeliveryJobStatus }): Promise<DeliveryProviderResult> {
    return { ok: false, error: "API documentation and credentials required." };
  }

  async cancelDelivery(): Promise<DeliveryProviderResult> {
    return { ok: false, error: "API documentation and credentials required." };
  }

  async verifyWebhook(request: Request): Promise<DeliveryProviderResult> {
    return { ok: false, error: "API documentation and credentials required." };
  }

  async normalizeStatus(payload: { providerStatus: string; currentStatus?: DeliveryJobStatus }): Promise<DeliveryProviderResult> {
    return { ok: false, error: "API documentation and credentials required." };
  }
}
