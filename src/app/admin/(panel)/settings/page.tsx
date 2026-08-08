import { DeliveryForm, PasswordForm, RestaurantForm } from "@/components/admin/settings-forms";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { deliveryProviderConfigRepository } from "@/lib/repositories/delivery-provider.repository";
import type { DeliveryProviderName } from "@/lib/delivery/providers/factory";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [settings, providerConfigs] = await Promise.all([
    settingsRepository.get(),
    deliveryProviderConfigRepository.getAll(),
  ]);

  const findCfg = (provider: DeliveryProviderName) => providerConfigs.find((p) => p.provider === provider);
  const cfgVal = (cfg: Record<string, unknown> | undefined, key: string, fallback: string) => {
    const v = cfg?.[key];
    return typeof v === "string" ? v : fallback;
  };

  const pandagoRow = findCfg("pandago");
  const pathaoRow = findCfg("pathao");
  const redxRow = findCfg("redx");
  const steadfastRow = findCfg("steadfast");
  const paperflyRow = findCfg("paperfly");
  const ecourierRow = findCfg("ecourier");
  const customRow = findCfg("custom");

  const pandagoCfg = pandagoRow?.config as Record<string, unknown> | undefined;
  const pathaoCfg = pathaoRow?.config as Record<string, unknown> | undefined;
  const redxCfg = redxRow?.config as Record<string, unknown> | undefined;
  const steadfastCfg = steadfastRow?.config as Record<string, unknown> | undefined;
  const paperflyCfg = paperflyRow?.config as Record<string, unknown> | undefined;
  const ecourierCfg = ecourierRow?.config as Record<string, unknown> | undefined;
  const customCfg = customRow?.config as Record<string, unknown> | undefined;

  const deliverySettings = {
    ...settings,
    pandagoApiKey: "",
    pandagoClientSecret: "",
    pandagoWebhookSecret: "",
    pathaoClientSecret: "",
    redxAccessToken: "",
    steadfastApiKey: "",
    steadfastSecretKey: "",
    paperflyPassword: "",
    ecourierApiKey: "",
    ecourierApiSecret: "",
    customApiKey: "",
    customApiSecret: "",
    customWebhookSecret: "",
    pandagoEnabled: pandagoRow?.enabled ?? settings.pandagoEnabled,
    pathaoEnabled: pathaoRow?.enabled ?? settings.pathaoEnabled,
    redxEnabled: redxRow?.enabled ?? settings.redxEnabled,
    steadfastEnabled: steadfastRow?.enabled ?? settings.steadfastEnabled,
    paperflyEnabled: paperflyRow?.enabled ?? settings.paperflyEnabled,
    ecourierEnabled: ecourierRow?.enabled ?? settings.ecourierEnabled,
    customEnabled: customRow?.enabled ?? settings.customEnabled,
    pandagoBaseUrl: cfgVal(pandagoCfg, "baseUrl", settings.pandagoBaseUrl ?? ""),
    pandagoClientId: cfgVal(pandagoCfg, "clientId", settings.pandagoClientId ?? ""),
    pandagoShopId: cfgVal(pandagoCfg, "shopId", settings.pandagoShopId ?? ""),
    pandagoPickupLocationId: cfgVal(pandagoCfg, "pickupLocationId", settings.pandagoPickupLocationId ?? ""),
    pandagoPickupName: cfgVal(pandagoCfg, "pickupName", settings.pandagoPickupName ?? ""),
    pandagoPickupPhone: cfgVal(pandagoCfg, "pickupPhone", settings.pandagoPickupPhone ?? ""),
    pandagoPickupAddress: cfgVal(pandagoCfg, "pickupAddress", settings.pandagoPickupAddress ?? ""),
    pandagoPickupLatitude: cfgVal(pandagoCfg, "pickupLatitude", settings.pandagoPickupLatitude ?? ""),
    pandagoPickupLongitude: cfgVal(pandagoCfg, "pickupLongitude", settings.pandagoPickupLongitude ?? ""),
    pathaoBaseUrl: cfgVal(pathaoCfg, "baseUrl", settings.pathaoBaseUrl ?? ""),
    pathaoClientId: cfgVal(pathaoCfg, "clientId", settings.pathaoClientId ?? ""),
    pathaoUsername: cfgVal(pathaoCfg, "username", settings.pathaoUsername ?? ""),
    pathaoStoreId: cfgVal(pathaoCfg, "storeId", settings.pathaoStoreId ?? ""),
    redxBaseUrl: cfgVal(redxCfg, "baseUrl", settings.redxBaseUrl ?? ""),
    redxStoreId: cfgVal(redxCfg, "storeId", settings.redxStoreId ?? ""),
    steadfastBaseUrl: cfgVal(steadfastCfg, "baseUrl", settings.steadfastBaseUrl ?? ""),
    paperflyBaseUrl: cfgVal(paperflyCfg, "baseUrl", settings.paperflyBaseUrl ?? ""),
    paperflyMerchantCode: cfgVal(paperflyCfg, "merchantCode", settings.paperflyMerchantCode ?? ""),
    paperflyUsername: cfgVal(paperflyCfg, "username", settings.paperflyUsername ?? ""),
    ecourierBaseUrl: cfgVal(ecourierCfg, "baseUrl", settings.ecourierBaseUrl ?? ""),
    ecourierUserId: cfgVal(ecourierCfg, "userId", settings.ecourierUserId ?? ""),
    customProviderName: cfgVal(customCfg, "providerName", settings.customProviderName ?? ""),
    customBaseUrl: cfgVal(customCfg, "baseUrl", settings.customBaseUrl ?? ""),
    customCreateEndpoint: cfgVal(customCfg, "createEndpoint", settings.customCreateEndpoint ?? ""),
    customStatusEndpoint: cfgVal(customCfg, "statusEndpoint", settings.customStatusEndpoint ?? ""),
    customCancelEndpoint: cfgVal(customCfg, "cancelEndpoint", settings.customCancelEndpoint ?? ""),
    customAuthType: cfgVal(customCfg, "authType", settings.customAuthType ?? ""),
    customHeaderName: cfgVal(customCfg, "headerName", settings.customHeaderName ?? ""),
    hasPandagoApiKey: Boolean(pandagoCfg?.apiKey ?? settings.pandagoApiKey ?? ""),
    hasPandagoClientSecret: Boolean(pandagoCfg?.clientSecret ?? settings.pandagoClientSecret ?? ""),
    hasPandagoWebhookSecret: Boolean(pandagoCfg?.webhookSecret ?? settings.pandagoWebhookSecret ?? ""),
    hasPathaoClientSecret: Boolean(pathaoCfg?.clientSecret ?? settings.pathaoClientSecret ?? ""),
    hasRedxAccessToken: Boolean(redxCfg?.accessToken ?? settings.redxAccessToken ?? ""),
    hasSteadfastApiKey: Boolean(steadfastCfg?.apiKey ?? settings.steadfastApiKey ?? ""),
    hasSteadfastSecretKey: Boolean(steadfastCfg?.secretKey ?? settings.steadfastSecretKey ?? ""),
    hasPaperflyPassword: Boolean(paperflyCfg?.password ?? settings.paperflyPassword ?? ""),
    hasECourierApiKey: Boolean(ecourierCfg?.apiKey ?? settings.ecourierApiKey ?? ""),
    hasECourierApiSecret: Boolean(ecourierCfg?.apiSecret ?? settings.ecourierApiSecret ?? ""),
    hasCustomApiKey: Boolean(customCfg?.apiKey ?? settings.customApiKey ?? ""),
    hasCustomApiSecret: Boolean(customCfg?.apiSecret ?? settings.customApiSecret ?? ""),
    hasCustomWebhookSecret: Boolean(customCfg?.webhookSecret ?? settings.customWebhookSecret ?? ""),
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Restaurant settings</h1>
        <p className="text-sm text-slate-500">Branding, contact details and menu appearance.</p>
      </div>
      <RestaurantForm settings={settings} />
      <DeliveryForm settings={deliverySettings} />
      <PasswordForm />
    </div>
  );
}
