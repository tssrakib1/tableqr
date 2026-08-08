import type { DeliveryJobStatus } from "@/lib/repositories/delivery.repository";
import type { DeliveryProvider, DeliveryProviderResult } from "@/lib/delivery/providers";

export interface PathaoProviderConfig {
  baseUrl: string;
  environment: "sandbox" | "production";
  clientId: string;
  clientSecret: string;
  username: string;
  password: string;
  storeId: string;
  webhookSecret: string;
}

export class PathaoProvider implements DeliveryProvider {
  constructor(private readonly config: PathaoProviderConfig) {}

  private isConfigured() {
    return Boolean(
      this.config.baseUrl &&
      this.config.clientId &&
      this.config.clientSecret &&
      this.config.username &&
      this.config.password &&
      this.config.storeId,
    );
  }

  private unavailable() {
    return { ok: false, error: "Official API contract required." };
  }

  async authenticate(): Promise<DeliveryProviderResult> {
    return this.unavailable();
  }

  async testConnection(): Promise<DeliveryProviderResult> {
    if (!this.isConfigured()) return this.unavailable();
    return this.unavailable();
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
    return this.unavailable();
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
    return this.unavailable();
  }

  async refreshStatus(payload: {
    providerJobId: string;
    currentStatus: DeliveryJobStatus;
  }): Promise<DeliveryProviderResult> {
    return this.getStatus(payload);
  }

  async cancelDelivery(payload: { providerJobId: string }): Promise<DeliveryProviderResult> {
    return this.unavailable();
  }

  async verifyWebhook(request: Request): Promise<DeliveryProviderResult> {
    return this.unavailable();
  }

  async normalizeStatus(payload: {
    providerStatus: string;
    currentStatus?: DeliveryJobStatus;
  }): Promise<DeliveryProviderResult> {
    return { ok: false, error: "Official API contract required." };
  }
}
