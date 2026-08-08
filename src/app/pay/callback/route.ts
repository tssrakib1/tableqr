import { NextResponse } from "next/server";
import { orderRepository } from "@/lib/repositories/order.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { paymentService } from "@/lib/services/payment.service";
import { orderService } from "@/lib/services/order.service";
import { getBaseUrl } from "@/lib/base-url";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderId = Number(url.searchParams.get("order"));
  const token = url.searchParams.get("token") ?? "";
  const invoiceId = url.searchParams.get("invoice_id") ?? "";
  const baseUrl = await getBaseUrl();

  const order = await orderRepository.find(orderId);
  if (!order || order.publicToken !== token) {
    return NextResponse.redirect(`${baseUrl}/`);
  }

  const settings = await settingsRepository.get();

  if (invoiceId && paymentService.isConfigured(settings)) {
    const verification = await paymentService.verify(settings, invoiceId);
    if (verification.status === "COMPLETED") {
      await orderService.markPaid(order.id, {
        transactionId: verification.transactionId,
        paymentMethod: verification.paymentMethod ?? "uddoktapay",
        invoiceId,
      });
    } else if (verification.status === "ERROR") {
      await orderRepository.update(order.id, { paymentStatus: "failed", invoiceId });
    }
  }

  return NextResponse.redirect(`${baseUrl}/order/${order.id}?token=${order.publicToken}`);
}
