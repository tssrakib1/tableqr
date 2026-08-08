import type { DeliveryProvider, DeliveryProviderResult } from "@/lib/delivery/providers";
import type { DeliveryJobStatus } from "@/lib/repositories/delivery.repository";

export interface CustomProviderConfig {
  providerName: string;
  baseUrl: string;
  createEndpoint: string;
  statusEndpoint: string;
  cancelEndpoint: string;
  authType: string;
  apiKey: string;
  apiSecret: string;
  headerName: string;
  webhookSecret: string;
}

export class CustomProvider implements DeliveryProvider {
  constructor(private readonly config: CustomProviderConfig) {}

  private isConfigured() {
    return Boolean(this.config.baseUrl && this.config.createEndpoint && this.config.apiKey);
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
