import { NextResponse } from "next/server";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { deliveryProviderConfigRepository } from "@/lib/repositories/delivery-provider.repository";
import { deliveryRepository } from "@/lib/repositories/delivery.repository";
import { type DeliveryJobStatus } from "@/lib/repositories/delivery.repository";

export const dynamic = "force-dynamic";

/**
 * PandaGo webhook placeholder scaffold.
 * Signature format is pending official docs and will be validated using the configured webhook secret.
 */
export async function POST(request: Request) {
  const settings = await settingsRepository.get();
  const providerConfig = await deliveryProviderConfigRepository.get("pandago");
  const secret = (providerConfig?.config?.webhookSecret as string) || settings.pandagoWebhookSecret;
  if (!secret) {
    return NextResponse.json({ error: "Webhook secret is not configured" }, { status: 401 });
  }

  const signature = request.headers.get("x-pandago-signature") ?? request.headers.get("x-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing webhook signature" }, { status: 401 });
  }

  /**
   * TODO: Implement official signature verification once PandaGo docs are available.
   * For now, webhook requests are rejected unless a pending signature contract is completed.
   */
  return NextResponse.json({ error: "Webhook signature verification not implemented; official format required." }, { status: 401 });
}
