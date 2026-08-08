import type { DeliveryJobStatus } from "@/lib/repositories/delivery.repository";

export type DeliveryProviderResult =
  | {
      ok: true;
      jobId?: string;
      status?: string;
      trackingUrl?: string;
      riderName?: string;
      riderPhone?: string;
      message?: string;
    }
  | { ok: false; error: string };

export interface DeliveryProvider {
  authenticate(): Promise<DeliveryProviderResult>;
  testConnection(): Promise<DeliveryProviderResult>;

  createDelivery(payload: {
    orderId: number;
    orderNumber: number;
    customerName: string;
    customerPhone: string;
    address: string;
    total: number;
    notes?: string | null;
  }): Promise<DeliveryProviderResult>;

  requestDelivery(payload: {
    orderId: number;
    orderNumber: number;
    customerName: string;
    customerPhone: string;
    address: string;
    total: number;
    notes?: string | null;
  }): Promise<DeliveryProviderResult>;

  getStatus(payload: {
    providerJobId: string;
    currentStatus: DeliveryJobStatus;
  }): Promise<DeliveryProviderResult>;

  refreshStatus(payload: {
    providerJobId: string;
    currentStatus: DeliveryJobStatus;
  }): Promise<DeliveryProviderResult>;

  cancelDelivery(payload: {
    providerJobId: string;
  }): Promise<DeliveryProviderResult>;

  verifyWebhook(request: Request): Promise<DeliveryProviderResult>;

  normalizeStatus(payload: {
    providerStatus: string;
    currentStatus?: DeliveryJobStatus;
  }): Promise<DeliveryProviderResult>;
}
