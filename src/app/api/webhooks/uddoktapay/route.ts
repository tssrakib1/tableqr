import { NextResponse } from "next/server";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { orderService } from "@/lib/services/order.service";
import { orderRepository } from "@/lib/repositories/order.repository";

export const dynamic = "force-dynamic";

/** Manual payment verification callback placeholder. */
export async function POST(request: Request) {
  const payload = (await request.json().catch(() => ({}))) as {
    status?: string;
    invoice_id?: string;
    transaction_id?: string;
    payment_method?: string;
    metadata?: { order_id?: string };
  };

  const orderId = Number(payload.metadata?.order_id ?? 0);
  if (!orderId) return NextResponse.json({ error: "Missing order reference" }, { status: 422 });

  const order = await orderRepository.find(orderId);
  if (!order || order.paymentMethod === "cash") {
    return NextResponse.json({ ok: true });
  }

  if ((payload.status ?? "").toUpperCase() === "COMPLETED") {
    await orderService.markPaid(orderId, {
      transactionId: payload.transaction_id,
      paymentMethod: order.paymentMethod,
      invoiceId: payload.invoice_id,
    });
  } else {
    await orderRepository.update(orderId, { paymentStatus: "rejected" });
  }

  return NextResponse.json({ ok: true });
}
