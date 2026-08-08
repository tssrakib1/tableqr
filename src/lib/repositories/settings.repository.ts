import { db } from "@/db";
import { settings, type Settings } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { hashPassword } from "@/lib/auth";

const DEFAULT_ID = 1;

const SETTINGS_COLUMN_DEFINITIONS: Array<{ key: keyof Settings; column: any; name: string }> = [
  { key: "id", column: settings.id, name: "id" },
  { key: "restaurantName", column: settings.restaurantName, name: "restaurant_name" },
  { key: "tagline", column: settings.tagline, name: "tagline" },
  { key: "logoUrl", column: settings.logoUrl, name: "logo_url" },
  { key: "coverUrl", column: settings.coverUrl, name: "cover_url" },
  { key: "address", column: settings.address, name: "address" },
  { key: "phone", column: settings.phone, name: "phone" },
  { key: "businessHours", column: settings.businessHours, name: "business_hours" },
  { key: "themeColor", column: settings.themeColor, name: "theme_color" },
  { key: "currency", column: settings.currency, name: "currency" },
  { key: "currencySymbol", column: settings.currencySymbol, name: "currency_symbol" },
  { key: "deliveryEnabled", column: settings.deliveryEnabled, name: "delivery_enabled" },
  { key: "deliveryCharge", column: settings.deliveryCharge, name: "delivery_charge" },
  { key: "minimumOrder", column: settings.minimumOrder, name: "minimum_order" },
  { key: "deliveryProvider", column: settings.deliveryProvider, name: "delivery_provider" },
  { key: "providerDisplayName", column: settings.providerDisplayName, name: "provider_display_name" },
  { key: "providerAccountId", column: settings.providerAccountId, name: "provider_account_id" },
  { key: "providerApiKey", column: settings.providerApiKey, name: "provider_api_key" },
  { key: "providerApiSecret", column: settings.providerApiSecret, name: "provider_api_secret" },
  { key: "providerEndpoint", column: settings.providerEndpoint, name: "provider_endpoint" },
  { key: "pandagoEnabled", column: settings.pandagoEnabled, name: "pandago_enabled" },
  { key: "pandagoEnvironment", column: settings.pandagoEnvironment, name: "pandago_environment" },
  { key: "pandagoApiKey", column: settings.pandagoApiKey, name: "pandago_api_key" },
  { key: "pandagoBaseUrl", column: settings.pandagoBaseUrl, name: "pandago_base_url" },
  { key: "pandagoClientId", column: settings.pandagoClientId, name: "pandago_client_id" },
  { key: "pandagoClientSecret", column: settings.pandagoClientSecret, name: "pandago_client_secret" },
  { key: "pandagoShopId", column: settings.pandagoShopId, name: "pandago_shop_id" },
  { key: "pandagoPickupLocationId", column: settings.pandagoPickupLocationId, name: "pandago_pickup_location_id" },
  { key: "pandagoWebhookSecret", column: settings.pandagoWebhookSecret, name: "pandago_webhook_secret" },
  { key: "pandagoPickupName", column: settings.pandagoPickupName, name: "pandago_pickup_name" },
  { key: "pandagoPickupPhone", column: settings.pandagoPickupPhone, name: "pandago_pickup_phone" },
  { key: "pandagoPickupAddress", column: settings.pandagoPickupAddress, name: "pandago_pickup_address" },
  { key: "pandagoPickupLatitude", column: settings.pandagoPickupLatitude, name: "pandago_pickup_latitude" },
  { key: "pandagoPickupLongitude", column: settings.pandagoPickupLongitude, name: "pandago_pickup_longitude" },
  { key: "pathaoEnabled", column: settings.pathaoEnabled, name: "pathao_enabled" },
  { key: "pathaoEnvironment", column: settings.pathaoEnvironment, name: "pathao_environment" },
  { key: "pathaoBaseUrl", column: settings.pathaoBaseUrl, name: "pathao_base_url" },
  { key: "pathaoClientId", column: settings.pathaoClientId, name: "pathao_client_id" },
  { key: "pathaoClientSecret", column: settings.pathaoClientSecret, name: "pathao_client_secret" },
  { key: "pathaoUsername", column: settings.pathaoUsername, name: "pathao_username" },
  { key: "pathaoPassword", column: settings.pathaoPassword, name: "pathao_password" },
  { key: "pathaoStoreId", column: settings.pathaoStoreId, name: "pathao_store_id" },
  { key: "pathaoWebhookSecret", column: settings.pathaoWebhookSecret, name: "pathao_webhook_secret" },
  { key: "redxEnabled", column: settings.redxEnabled, name: "redx_enabled" },
  { key: "redxBaseUrl", column: settings.redxBaseUrl, name: "redx_base_url" },
  { key: "redxAccessToken", column: settings.redxAccessToken, name: "redx_access_token" },
  { key: "redxStoreId", column: settings.redxStoreId, name: "redx_store_id" },
  { key: "redxWebhookSecret", column: settings.redxWebhookSecret, name: "redx_webhook_secret" },
  { key: "steadfastEnabled", column: settings.steadfastEnabled, name: "steadfast_enabled" },
  { key: "steadfastBaseUrl", column: settings.steadfastBaseUrl, name: "steadfast_base_url" },
  { key: "steadfastApiKey", column: settings.steadfastApiKey, name: "steadfast_api_key" },
  { key: "steadfastSecretKey", column: settings.steadfastSecretKey, name: "steadfast_secret_key" },
  { key: "steadfastWebhookSecret", column: settings.steadfastWebhookSecret, name: "steadfast_webhook_secret" },
  { key: "paperflyEnabled", column: settings.paperflyEnabled, name: "paperfly_enabled" },
  { key: "paperflyBaseUrl", column: settings.paperflyBaseUrl, name: "paperfly_base_url" },
  { key: "paperflyMerchantCode", column: settings.paperflyMerchantCode, name: "paperfly_merchant_code" },
  { key: "paperflyUsername", column: settings.paperflyUsername, name: "paperfly_username" },
  { key: "paperflyPassword", column: settings.paperflyPassword, name: "paperfly_password" },
  { key: "paperflyWebhookSecret", column: settings.paperflyWebhookSecret, name: "paperfly_webhook_secret" },
  { key: "ecourierEnabled", column: settings.ecourierEnabled, name: "ecourier_enabled" },
  { key: "ecourierBaseUrl", column: settings.ecourierBaseUrl, name: "ecourier_base_url" },
  { key: "ecourierApiKey", column: settings.ecourierApiKey, name: "ecourier_api_key" },
  { key: "ecourierApiSecret", column: settings.ecourierApiSecret, name: "ecourier_api_secret" },
  { key: "ecourierUserId", column: settings.ecourierUserId, name: "ecourier_user_id" },
  { key: "ecourierWebhookSecret", column: settings.ecourierWebhookSecret, name: "ecourier_webhook_secret" },
  { key: "customEnabled", column: settings.customEnabled, name: "custom_enabled" },
  { key: "customProviderName", column: settings.customProviderName, name: "custom_provider_name" },
  { key: "customBaseUrl", column: settings.customBaseUrl, name: "custom_base_url" },
  { key: "customCreateEndpoint", column: settings.customCreateEndpoint, name: "custom_create_endpoint" },
  { key: "customStatusEndpoint", column: settings.customStatusEndpoint, name: "custom_status_endpoint" },
  { key: "customCancelEndpoint", column: settings.customCancelEndpoint, name: "custom_cancel_endpoint" },
  { key: "customAuthType", column: settings.customAuthType, name: "custom_auth_type" },
  { key: "customApiKey", column: settings.customApiKey, name: "custom_api_key" },
  { key: "customApiSecret", column: settings.customApiSecret, name: "custom_api_secret" },
  { key: "customHeaderName", column: settings.customHeaderName, name: "custom_header_name" },
  { key: "customWebhookSecret", column: settings.customWebhookSecret, name: "custom_webhook_secret" },
  { key: "cashPaymentEnabled", column: settings.cashPaymentEnabled, name: "cash_payment_enabled" },
  { key: "bkashEnabled", column: settings.bkashEnabled, name: "bkash_enabled" },
  { key: "bkashNumber", column: settings.bkashNumber, name: "bkash_number" },
  { key: "bkashAccountType", column: settings.bkashAccountType, name: "bkash_account_type" },
  { key: "bkashDescription", column: settings.bkashDescription, name: "bkash_description" },
  { key: "bkashDisplayName", column: settings.bkashDisplayName, name: "bkash_display_name" },
  { key: "bkashLogoUrl", column: settings.bkashLogoUrl, name: "bkash_logo_url" },
  { key: "nagadEnabled", column: settings.nagadEnabled, name: "nagad_enabled" },
  { key: "nagadNumber", column: settings.nagadNumber, name: "nagad_number" },
  { key: "nagadAccountType", column: settings.nagadAccountType, name: "nagad_account_type" },
  { key: "nagadDescription", column: settings.nagadDescription, name: "nagad_description" },
  { key: "nagadDisplayName", column: settings.nagadDisplayName, name: "nagad_display_name" },
  { key: "nagadLogoUrl", column: settings.nagadLogoUrl, name: "nagad_logo_url" },
  { key: "rocketEnabled", column: settings.rocketEnabled, name: "rocket_enabled" },
  { key: "rocketNumber", column: settings.rocketNumber, name: "rocket_number" },
  { key: "rocketAccountType", column: settings.rocketAccountType, name: "rocket_account_type" },
  { key: "rocketDescription", column: settings.rocketDescription, name: "rocket_description" },
  { key: "rocketDisplayName", column: settings.rocketDisplayName, name: "rocket_display_name" },
  { key: "rocketLogoUrl", column: settings.rocketLogoUrl, name: "rocket_logo_url" },
  { key: "adminPasswordHash", column: settings.adminPasswordHash, name: "admin_password_hash" },
  { key: "updatedAt", column: settings.updatedAt, name: "updated_at" },
];

const SETTINGS_COLUMN_NAME_MAP: Record<keyof Settings, string> = Object.fromEntries(
  SETTINGS_COLUMN_DEFINITIONS.map(({ key, name }) => [key, name]),
) as Record<keyof Settings, string>;

const SETTINGS_DEFAULTS: Partial<Settings> = {
  logoUrl: "",
  coverUrl: "",
  providerDisplayName: "",
  providerAccountId: "",
  providerApiKey: "",
  providerApiSecret: "",
  providerEndpoint: "",
  pandagoApiKey: "",
  pandagoBaseUrl: "",
  pandagoClientId: "",
  pandagoClientSecret: "",
  pandagoShopId: "",
  pandagoPickupLocationId: "",
  pandagoWebhookSecret: "",
  pandagoPickupName: "",
  pandagoPickupPhone: "",
  pandagoPickupAddress: "",
  pandagoPickupLatitude: "",
  pandagoPickupLongitude: "",
  pathaoBaseUrl: "",
  pathaoClientId: "",
  pathaoClientSecret: "",
  pathaoUsername: "",
  pathaoPassword: "",
  pathaoStoreId: "",
  pathaoWebhookSecret: "",
  redxBaseUrl: "",
  redxAccessToken: "",
  redxStoreId: "",
  redxWebhookSecret: "",
  steadfastBaseUrl: "",
  steadfastApiKey: "",
  steadfastSecretKey: "",
  steadfastWebhookSecret: "",
  paperflyEnabled: false,
  paperflyBaseUrl: "",
  paperflyMerchantCode: "",
  paperflyUsername: "",
  paperflyPassword: "",
  paperflyWebhookSecret: "",
  ecourierEnabled: false,
  ecourierBaseUrl: "",
  ecourierApiKey: "",
  ecourierApiSecret: "",
  ecourierUserId: "",
  ecourierWebhookSecret: "",
  customEnabled: false,
  customProviderName: "",
  customBaseUrl: "",
  customCreateEndpoint: "",
  customStatusEndpoint: "",
  customCancelEndpoint: "",
  customAuthType: "",
  customApiKey: "",
  customApiSecret: "",
  customHeaderName: "",
  customWebhookSecret: "",
  bkashNumber: "",
  bkashAccountType: "Personal",
  bkashDescription: "",
  bkashDisplayName: "bKash",
  bkashLogoUrl: "",
  nagadNumber: "",
  nagadAccountType: "Personal",
  nagadDescription: "",
  nagadDisplayName: "Nagad",
  nagadLogoUrl: "",
  rocketNumber: "",
  rocketAccountType: "Personal",
  rocketDescription: "",
  rocketDisplayName: "Rocket",
  rocketLogoUrl: "",
};

const SETTINGS_UPDATABLE = new Set<keyof Settings>([
  "restaurantName",
  "tagline",
  "logoUrl",
  "coverUrl",
  "address",
  "phone",
  "businessHours",
  "themeColor",
  "currency",
  "currencySymbol",
  "deliveryEnabled",
  "deliveryCharge",
  "minimumOrder",
  "deliveryProvider",
  "providerDisplayName",
  "providerAccountId",
  "providerApiKey",
  "providerApiSecret",
  "providerEndpoint",
  "pandagoEnabled",
  "pandagoEnvironment",
  "pandagoApiKey",
  "pandagoBaseUrl",
  "pandagoClientId",
  "pandagoClientSecret",
  "pandagoShopId",
  "pandagoPickupLocationId",
  "pandagoWebhookSecret",
  "pandagoPickupName",
  "pandagoPickupPhone",
  "pandagoPickupAddress",
  "pandagoPickupLatitude",
  "pandagoPickupLongitude",
  "pathaoEnabled",
  "pathaoEnvironment",
  "pathaoBaseUrl",
  "pathaoClientId",
  "pathaoClientSecret",
  "pathaoUsername",
  "pathaoPassword",
  "pathaoStoreId",
  "pathaoWebhookSecret",
  "redxEnabled",
  "redxBaseUrl",
  "redxAccessToken",
  "redxStoreId",
  "redxWebhookSecret",
  "steadfastEnabled",
  "steadfastBaseUrl",
  "steadfastApiKey",
  "steadfastSecretKey",
  "steadfastWebhookSecret",
  "paperflyEnabled",
  "cashPaymentEnabled",
  "bkashEnabled",
  "bkashNumber",
  "bkashAccountType",
  "bkashDescription",
  "bkashDisplayName",
  "bkashLogoUrl",
  "nagadEnabled",
  "nagadNumber",
  "nagadAccountType",
  "nagadDescription",
  "nagadDisplayName",
  "nagadLogoUrl",
  "rocketEnabled",
  "rocketNumber",
  "rocketAccountType",
  "rocketDescription",
  "rocketDisplayName",
  "rocketLogoUrl",
  "adminPasswordHash",
]);

// Build select object from all defined columns
function buildSettingsSelect() {
  const select: Record<string, any> = {};
  for (const { key, column } of SETTINGS_COLUMN_DEFINITIONS) {
    select[key] = column;
  }
  return select;
}

export const settingsRepository = {
  async get(): Promise<Settings> {
    const settingsSelect = buildSettingsSelect();
    const rows = await db.select(settingsSelect as any).from(settings).where(eq(settings.id, DEFAULT_ID)).limit(1);

    if (rows.length > 0) {
      const result: Record<string, unknown> = { ...SETTINGS_DEFAULTS };
      for (const [key, value] of Object.entries(rows[0] as Settings)) {
        result[key] = value ?? result[key];
      }
      return result as Settings;
    }

    const insertValues: Partial<Settings> = {
      ...SETTINGS_DEFAULTS,
      id: DEFAULT_ID,
      restaurantName: "Spice & Ember",
      tagline: "Wood-fired kitchen · Dhaka",
      adminPasswordHash: hashPassword(process.env.ADMIN_PASSWORD ?? "admin123"),
    };

    await db.insert(settings).values(insertValues);

    const [existing] = await db.select(settingsSelect as any).from(settings).where(eq(settings.id, DEFAULT_ID)).limit(1);
    return { ...SETTINGS_DEFAULTS, ...existing } as Settings;
  },

  async update(values: Partial<Settings>): Promise<Settings> {
    // Ensure settings row exists
    await this.get();

    // Filter to only updatable columns
    const safeValues = Object.fromEntries(
      Object.entries(values).filter(([key]) => SETTINGS_UPDATABLE.has(key as keyof Settings)),
    ) as Partial<Settings>;

    // Update the database
    await db.update(settings).set({ ...safeValues, updatedAt: sql`CURRENT_TIMESTAMP` }).where(eq(settings.id, DEFAULT_ID));

    // Fetch and return updated settings
    const settingsSelect = buildSettingsSelect();
    const [updated] = await db.select(settingsSelect as any).from(settings).where(eq(settings.id, DEFAULT_ID)).limit(1);
    const resultSettings = { ...SETTINGS_DEFAULTS, ...(updated as Partial<Settings>) } as Settings;
    return resultSettings;
  },
};
