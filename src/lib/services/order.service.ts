import { randomBytes } from "node:crypto";
import { productRepository } from "@/lib/repositories/catalog.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import {
  orderRepository,
  type NewOrderItem,
  type OrderWithItems,
} from "@/lib/repositories/order.repository";
import type { CheckoutInput } from "@/lib/validation";
import type { Settings } from "@/db/schema";

export type CreateOrderResult =
  | { ok: true; order: OrderWithItems; settings: Settings }
  | { ok: false; error: string };

export const orderService = {
  async createFromCheckout(input: CheckoutInput): Promise<CreateOrderResult> {
    const settings = await settingsRepository.get();

    if (input.type === "delivery" && !settings.deliveryEnabled) {
      return { ok: false, error: "Delivery orders are currently disabled." };
    }

    const catalog = await productRepository.all();
    const byId = new Map(catalog.map((p) => [p.id, p]));

    const items: NewOrderItem[] = [];
    let subtotal = 0;

    for (const line of input.items) {
      const product = byId.get(line.productId);
      if (!product) return { ok: false, error: "A product in your cart no longer exists." };
      if (!product.isAvailable) {
        return { ok: false, error: `${product.name} is out of stock right now.` };
      }
      const unitPrice = Number(product.price);
      const lineTotal = unitPrice * line.quantity;
      subtotal += lineTotal;
      items.push({
        productId: product.id,
        name: product.name,
        unitPrice: unitPrice.toFixed(2),
        quantity: line.quantity,
        note: line.note?.trim() || null,
        lineTotal: lineTotal.toFixed(2),
      });
    }

    const deliveryCharge = input.type === "delivery" ? Number(settings.deliveryCharge) : 0;

    if (input.type === "delivery" && subtotal < Number(settings.minimumOrder)) {
      return {
        ok: false,
        error: `Minimum order for delivery is ${settings.currencySymbol}${Number(
          settings.minimumOrder,
        )}.`,
      };
    }

    const total = subtotal + deliveryCharge;
    const orderNumber = await orderRepository.nextOrderNumber();
    const paymentMethod = input.paymentMethod;

    if (paymentMethod === "cash" && !settings.cashPaymentEnabled) {
      return { ok: false, error: "Cash payments are currently disabled." };
    }
    if (paymentMethod === "bkash" && !settings.bkashEnabled) {
      return { ok: false, error: "bKash payments are currently disabled." };
    }
    if (paymentMethod === "nagad" && !settings.nagadEnabled) {
      return { ok: false, error: "Nagad payments are currently disabled." };
    }
    if (paymentMethod === "rocket" && !settings.rocketEnabled) {
      return { ok: false, error: "Rocket payments are currently disabled." };
    }

    const paymentStatus = paymentMethod === "cash" ? "unpaid" : "pending_verification";

    const order = await orderRepository.create(
      {
        orderNumber,
        type: input.type,
        tableNumber: input.type === "dine_in" ? input.tableNumber || null : null,
        customerName: input.customerName ?? "",
        customerPhone: input.customerPhone ?? "",
        address: input.type === "delivery" ? input.address : null,
        note: input.note?.trim() || null,
        subtotal: subtotal.toFixed(2),
        deliveryCharge: deliveryCharge.toFixed(2),
        total: total.toFixed(2),
        paymentStatus,
        paymentMethod,
        paymentSenderNumber: input.paymentSenderNumber?.trim() || null,
        paymentTransactionId: input.paymentTransactionId?.trim() || null,
        paymentNote: input.paymentNote?.trim() || null,
        publicToken: randomBytes(12).toString("hex"),
      },
      items,
    );

    return { ok: true, order, settings };
  },

  /** Marks an order paid; it then shows up as a new order in the admin panel. */
  async markPaid(
    orderId: number,
    payload: {
      transactionId?: string;
      paymentMethod?: string;
      invoiceId?: string;
      paidAt?: string | null;
      paidBy?: number | null;
    },
  ): Promise<OrderWithItems | undefined> {
    const existing = await orderRepository.find(orderId);
    if (!existing) return undefined;

    if (existing.paymentStatus !== "paid") {
      await orderRepository.update(orderId, {
        paymentStatus: "paid",
        status: existing.status === "cancelled" ? "new" : existing.status,
        transactionId: payload.transactionId ?? existing.transactionId,
        paymentMethod: payload.paymentMethod ?? existing.paymentMethod ?? "online",
        invoiceId: payload.invoiceId ?? existing.invoiceId,
        paidAt: payload.paidAt ?? new Date().toISOString().slice(0, 19).replace("T", " "),
        paidBy: payload.paidBy ?? existing.paidBy ?? null,
      });
    }

    return orderRepository.find(orderId);
  },
};
