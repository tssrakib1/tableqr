import { ManualProvider } from "./manual.provider";
import { PandagoProvider } from "./pandago.provider";
import { PathaoProvider } from "./pathao.provider";
import { RedxProvider } from "./redx.provider";
import { SteadFastProvider } from "./steadfast.provider";
import { PaperflyProvider } from "./paperfly.provider";
import { ECourierProvider } from "./ecourier.provider";
import { CustomProvider } from "./custom.provider";
import { UnsupportedDeliveryProvider } from "./unsupported.provider";
import type { DeliveryProvider } from "@/lib/delivery/providers";
import type { Settings } from "@/db/schema";
import type { DeliveryProviderConfigPayload } from "@/lib/repositories/delivery-provider.repository";

export type DeliveryProviderName =
  | "manual"
  | "pandago"
  | "pathao"
  | "redx"
  | "steadfast"
  | "paperfly"
  | "ecourier"
  | "custom";

export const DELIVERY_PROVIDERS: Record<DeliveryProviderName, { label: string }> = {
  manual: { label: "Manual rider fallback" },
  pandago: { label: "PandaGo" },
  pathao: { label: "Pathao" },
  redx: { label: "RedX" },
  steadfast: { label: "SteadFast" },
  paperfly: { label: "Paperfly" },
  ecourier: { label: "eCourier" },
  custom: { label: "Custom provider" },
};

export function isDeliveryProvider(value: string): value is DeliveryProviderName {
  return (
    value === "manual" ||
    value === "pandago" ||
    value === "pathao" ||
    value === "redx" ||
    value === "steadfast" ||
    value === "paperfly" ||
    value === "ecourier" ||
    value === "custom"
  );
}

export function createDeliveryProvider(
  settings: Settings,
  providerOverride?: string,
  providerConfig?: DeliveryProviderConfigPayload | null,
): DeliveryProvider {
  const requestedProvider = providerOverride ?? settings.deliveryProvider;
  const selectedProvider: DeliveryProviderName = isDeliveryProvider(requestedProvider)
    ? requestedProvider
    : "manual";

  const cfg = (providerConfig ?? {}) as Record<string, unknown>;

  function cfgStr(key: string, fallback: string) {
    const v = cfg[key];
    if (typeof v === "string") return v;
    const s = (settings as any)[key];
    if (typeof s === "string") return s;
    return fallback;
  }

  function cfgSecret(key: string, fallback?: string) {
    const v = cfg[key];
    if (typeof v === "string" && v.length > 0) return v;
    const s = (settings as any)[key];
    if (typeof s === "string" && s.length > 0) return s;
    return fallback ?? "";
  }

  if (selectedProvider === "pandago") {
    return new PandagoProvider({
      baseUrl: cfgStr("baseUrl", settings.pandagoBaseUrl),
      apiKey: cfgStr("apiKey", settings.pandagoApiKey),
      clientId: cfgStr("clientId", settings.pandagoClientId),
      clientSecret: cfgSecret("clientSecret", settings.pandagoClientSecret),
      shopId: cfgStr("shopId", settings.pandagoShopId),
      pickupLocationId: cfgStr("pickupLocationId", settings.pandagoPickupLocationId),
    });
  }

  if (selectedProvider === "manual") {
    return new ManualProvider();
  }

  if (selectedProvider === "pathao") {
    return new PathaoProvider({
      baseUrl: cfgStr("baseUrl", settings.pathaoBaseUrl),
      environment: (cfgStr("environment", settings.pathaoEnvironment) as "sandbox" | "production"),
      clientId: cfgStr("clientId", settings.pathaoClientId),
      clientSecret: cfgSecret("clientSecret", settings.pathaoClientSecret),
      username: cfgStr("username", settings.pathaoUsername),
      password: cfgSecret("password", settings.pathaoPassword),
      storeId: cfgStr("storeId", settings.pathaoStoreId),
      webhookSecret: cfgSecret("webhookSecret", settings.pathaoWebhookSecret),
    });
  }

  if (selectedProvider === "redx") {
    return new RedxProvider({
      baseUrl: cfgStr("baseUrl", settings.redxBaseUrl),
      accessToken: cfgSecret("accessToken", settings.redxAccessToken),
      storeId: cfgStr("storeId", settings.redxStoreId),
      webhookSecret: cfgSecret("webhookSecret", settings.redxWebhookSecret),
    });
  }

  if (selectedProvider === "steadfast") {
    return new SteadFastProvider({
      baseUrl: cfgStr("baseUrl", settings.steadfastBaseUrl),
      apiKey: cfgSecret("apiKey", settings.steadfastApiKey),
      secretKey: cfgSecret("secretKey", settings.steadfastSecretKey),
      webhookSecret: cfgSecret("webhookSecret", settings.steadfastWebhookSecret),
    });
  }

  if (selectedProvider === "paperfly") {
    return new PaperflyProvider({
      baseUrl: cfgStr("baseUrl", settings.paperflyBaseUrl),
      merchantCode: cfgStr("merchantCode", settings.paperflyMerchantCode),
      username: cfgStr("username", settings.paperflyUsername),
      password: cfgSecret("password", settings.paperflyPassword),
      webhookSecret: cfgSecret("webhookSecret", settings.paperflyWebhookSecret),
    });
  }

  if (selectedProvider === "ecourier") {
    return new ECourierProvider({
      baseUrl: cfgStr("baseUrl", settings.ecourierBaseUrl),
      apiKey: cfgSecret("apiKey", settings.ecourierApiKey),
      apiSecret: cfgSecret("apiSecret", settings.ecourierApiSecret),
      userId: cfgStr("userId", settings.ecourierUserId),
      webhookSecret: cfgSecret("webhookSecret", settings.ecourierWebhookSecret),
    });
  }

  if (selectedProvider === "custom") {
    return new CustomProvider({
      providerName: cfgStr("providerName", settings.customProviderName),
      baseUrl: cfgStr("baseUrl", settings.customBaseUrl),
      createEndpoint: cfgStr("createEndpoint", settings.customCreateEndpoint),
      statusEndpoint: cfgStr("statusEndpoint", settings.customStatusEndpoint),
      cancelEndpoint: cfgStr("cancelEndpoint", settings.customCancelEndpoint),
      authType: cfgStr("authType", settings.customAuthType),
      apiKey: cfgSecret("apiKey", settings.customApiKey),
      apiSecret: cfgSecret("apiSecret", settings.customApiSecret),
      headerName: cfgStr("headerName", settings.customHeaderName),
      webhookSecret: cfgSecret("webhookSecret", settings.customWebhookSecret),
    });
  }

  return new UnsupportedDeliveryProvider("Unknown delivery provider");
}

export function getDeliveryProviderLabel(provider: string): string {
  if (isDeliveryProvider(provider)) return DELIVERY_PROVIDERS[provider].label;
  return provider;
}
