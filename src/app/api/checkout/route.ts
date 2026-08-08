import { NextResponse } from "next/server";
import { checkoutRequest } from "@/lib/validation";
import { orderService } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = checkoutRequest.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid order data" },
      { status: 422 },
    );
  }

  const result = await orderService.createFromCheckout(parsed.data);
  if (result.ok === false) return NextResponse.json({ error: result.error }, { status: 422 });

  const { order } = result;
  const successPath = `/order/${order.id}?token=${order.publicToken}`;
  const paymentLabel =
    order.paymentMethod === "cash"
      ? "Please pay in cash at the restaurant."
      : `Please send payment to the selected ${order.paymentMethod} account and wait for verification.`;

  return NextResponse.json({
    redirectUrl: `${successPath}&message=${encodeURIComponent(`Your order has been placed successfully. ${paymentLabel}`)}`,
  });
}
