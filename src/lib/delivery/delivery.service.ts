import { createDeliveryProvider, getDeliveryProviderLabel } from "@/lib/delivery/providers/factory";
import { deliveryRepository } from "@/lib/repositories/delivery.repository";
import { deliveryProviderConfigRepository } from "@/lib/repositories/delivery-provider.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { orderRepository } from "@/lib/repositories/order.repository";

export type DeliveryCreationResult =
  | { ok: true; jobId: number }
  | { ok: false; error: string };

export const deliveryService = {
  async createForOrder(orderId: number) {
    const order = await orderRepository.find(orderId);
    if (!order) return { ok: false, error: "Order not found." };
    if (order.type !== "delivery") return { ok: false, error: "Order is not a delivery." };

    const settings = await settingsRepository.get();
    if (!settings.deliveryEnabled) {
      return { ok: false, error: "Delivery is not enabled in settings." };
    }

    const existingJob = await deliveryRepository.findByOrder(order.id);
    if (existingJob) {
      return { ok: false, error: "A delivery job already exists for this order." };
    }

    const providerConfig = await deliveryProviderConfigRepository.get(settings.deliveryProvider);
    const providerEnabled = providerConfig?.enabled ??
      (settings.deliveryProvider === "pandago"
        ? settings.pandagoEnabled
        : settings.deliveryProvider === "pathao"
        ? settings.pathaoEnabled
        : settings.deliveryProvider === "redx"
        ? settings.redxEnabled
        : settings.deliveryProvider === "steadfast"
        ? settings.steadfastEnabled
        : settings.deliveryProvider === "paperfly"
        ? settings.paperflyEnabled
        : settings.deliveryProvider === "ecourier"
        ? settings.ecourierEnabled
        : settings.deliveryProvider === "custom"
        ? settings.customEnabled
        : true);

    if (settings.deliveryProvider !== "manual" && !providerEnabled) {
      return {
        ok: false,
        error: `${getDeliveryProviderLabel(settings.deliveryProvider)} integration is disabled in settings.`,
      };
    }

    const provider = createDeliveryProvider(settings, settings.deliveryProvider, providerConfig?.config ?? null);
    const payload = {
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      address: order.address ?? "",
      total: Number(order.total),
      notes: order.note ?? undefined,
    };

    const providerResult = await provider.requestDelivery(payload);
    if (providerResult.ok === false) return { ok: false, error: providerResult.error };

    const job = await deliveryRepository.create(order.id, settings.deliveryProvider, {
      status: "requested",
      providerJobId: providerResult.jobId ?? null,
      riderName: providerResult.riderName ?? null,
      riderPhone: providerResult.riderPhone ?? null,
      trackingUrl: providerResult.trackingUrl ?? null,
      notes: order.note ?? null,
    });

    return { ok: true, jobId: job.id };
  },
};
