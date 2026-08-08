"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Settings } from "@/db/schema";
import { categoryRepository, productRepository } from "@/lib/repositories/catalog.repository";
import { deliveryRepository } from "@/lib/repositories/delivery.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { deliveryProviderConfigRepository } from "@/lib/repositories/delivery-provider.repository";
import {
  orderRepository,
  ORDER_STATUSES,
  type OrderStatus,
} from "@/lib/repositories/order.repository";
import { createDeliveryProvider } from "@/lib/delivery/providers/factory";
import { deliveryService } from "@/lib/delivery/delivery.service";
import {
  categoryRequest,
  deliverySettingsRequest,
  paymentSettingsRequest,
  productRequest,
  restaurantSettingsRequest,
} from "@/lib/validation";
import type { DeliveryJobStatus } from "@/lib/repositories/delivery.repository";
import {
  createSession,
  destroySession,
  hashPassword,
  isAuthenticated,
  verifyPassword,
} from "@/lib/auth";
import { slugify } from "@/lib/format";

export type FormState = { ok?: boolean; error?: string; message?: string };

async function guard(): Promise<void> {
  if (!(await isAuthenticated())) redirect("/admin/login");
}

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the form values";
}

function bool(value: FormDataEntryValue | null): boolean {
  return value === "on" || value === "true" || value === "1";
}

function refreshAdmin(paths: string[] = []) {
  ["/admin", "/menu/dine-in", "/menu/delivery", ...paths].forEach((p) => revalidatePath(p));
}

/* ------------------------------- auth ---------------------------------- */

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const settings = await settingsRepository.get();

  if (!verifyPassword(password, settings.adminPasswordHash)) {
    return { error: "Incorrect password. Please try again." };
  }
  await createSession();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

export async function changePasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await guard();
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const settings = await settingsRepository.get();

  if (!verifyPassword(current, settings.adminPasswordHash)) {
    return { error: "Current password is incorrect" };
  }
  if (next.length < 6) return { error: "New password must be at least 6 characters" };

  await settingsRepository.update({ adminPasswordHash: hashPassword(next) });
  return { ok: true, message: "Password updated" };
}

/* ----------------------------- settings -------------------------------- */

export async function saveRestaurantSettings(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await guard();
  const parsed = restaurantSettingsRequest.safeParse({
    restaurantName: formData.get("restaurantName"),
    tagline: formData.get("tagline") ?? "",
    logoUrl: formData.get("logoUrl") ?? "",
    coverUrl: formData.get("coverUrl") ?? "",
    address: formData.get("address") ?? "",
    phone: formData.get("phone") ?? "",
    businessHours: formData.get("businessHours") ?? "",
    themeColor: formData.get("themeColor"),
    currencySymbol: formData.get("currencySymbol"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  await settingsRepository.update({
    ...parsed.data,
    logoUrl: parsed.data.logoUrl || null,
    coverUrl: parsed.data.coverUrl || null,
  });
  refreshAdmin(["/admin/settings"]);
  return { ok: true, message: "Restaurant settings saved" };
}

export async function saveDeliverySettings(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await guard();
  const parsed = deliverySettingsRequest.safeParse({
    deliveryEnabled: bool(formData.get("deliveryEnabled")),
    deliveryCharge: formData.get("deliveryCharge"),
    minimumOrder: formData.get("minimumOrder"),
    deliveryProvider: formData.get("deliveryProvider"),
    pandagoEnabled: bool(formData.get("pandagoEnabled")),
    pandagoEnvironment: formData.get("pandagoEnvironment"),
    pandagoApiKey: formData.get("pandagoApiKey") ?? "",
    pandagoBaseUrl: formData.get("pandagoBaseUrl") ?? "",
    pandagoClientId: formData.get("pandagoClientId") ?? "",
    pandagoClientSecret: formData.get("pandagoClientSecret") ?? "",
    pandagoShopId: formData.get("pandagoShopId") ?? "",
    pandagoPickupLocationId: formData.get("pandagoPickupLocationId") ?? "",
    pandagoWebhookSecret: formData.get("pandagoWebhookSecret") ?? "",
    pandagoPickupName: formData.get("pandagoPickupName") ?? "",
    pandagoPickupPhone: formData.get("pandagoPickupPhone") ?? "",
    pandagoPickupAddress: formData.get("pandagoPickupAddress") ?? "",
    pandagoPickupLatitude: formData.get("pandagoPickupLatitude") ?? "",
    pandagoPickupLongitude: formData.get("pandagoPickupLongitude") ?? "",
    pathaoEnabled: bool(formData.get("pathaoEnabled")),
    pathaoEnvironment: formData.get("pathaoEnvironment"),
    pathaoBaseUrl: formData.get("pathaoBaseUrl") ?? "",
    pathaoClientId: formData.get("pathaoClientId") ?? "",
    pathaoClientSecret: formData.get("pathaoClientSecret") ?? "",
    pathaoUsername: formData.get("pathaoUsername") ?? "",
    pathaoPassword: formData.get("pathaoPassword") ?? "",
    pathaoStoreId: formData.get("pathaoStoreId") ?? "",
    pathaoWebhookSecret: formData.get("pathaoWebhookSecret") ?? "",
    redxEnabled: bool(formData.get("redxEnabled")),
    redxBaseUrl: formData.get("redxBaseUrl") ?? "",
    redxAccessToken: formData.get("redxAccessToken") ?? "",
    redxStoreId: formData.get("redxStoreId") ?? "",
    redxWebhookSecret: formData.get("redxWebhookSecret") ?? "",
    steadfastEnabled: bool(formData.get("steadfastEnabled")),
    steadfastBaseUrl: formData.get("steadfastBaseUrl") ?? "",
    steadfastApiKey: formData.get("steadfastApiKey") ?? "",
    steadfastSecretKey: formData.get("steadfastSecretKey") ?? "",
    steadfastWebhookSecret: formData.get("steadfastWebhookSecret") ?? "",
    paperflyEnabled: bool(formData.get("paperflyEnabled")),
    paperflyBaseUrl: formData.get("paperflyBaseUrl") ?? "",
    paperflyMerchantCode: formData.get("paperflyMerchantCode") ?? "",
    paperflyUsername: formData.get("paperflyUsername") ?? "",
    paperflyPassword: formData.get("paperflyPassword") ?? "",
    paperflyWebhookSecret: formData.get("paperflyWebhookSecret") ?? "",
    ecourierEnabled: bool(formData.get("ecourierEnabled")),
    ecourierBaseUrl: formData.get("ecourierBaseUrl") ?? "",
    ecourierApiKey: formData.get("ecourierApiKey") ?? "",
    ecourierApiSecret: formData.get("ecourierApiSecret") ?? "",
    ecourierUserId: formData.get("ecourierUserId") ?? "",
    ecourierWebhookSecret: formData.get("ecourierWebhookSecret") ?? "",
    customEnabled: bool(formData.get("customEnabled")),
    customProviderName: formData.get("customProviderName") ?? "",
    customBaseUrl: formData.get("customBaseUrl") ?? "",
    customCreateEndpoint: formData.get("customCreateEndpoint") ?? "",
    customStatusEndpoint: formData.get("customStatusEndpoint") ?? "",
    customCancelEndpoint: formData.get("customCancelEndpoint") ?? "",
    customAuthType: formData.get("customAuthType") ?? "",
    customApiKey: formData.get("customApiKey") ?? "",
    customApiSecret: formData.get("customApiSecret") ?? "",
    customHeaderName: formData.get("customHeaderName") ?? "",
    customWebhookSecret: formData.get("customWebhookSecret") ?? "",
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const updatePayload: Record<string, any> = {
    deliveryEnabled: parsed.data.deliveryEnabled,
    deliveryCharge: parsed.data.deliveryCharge.toFixed(2),
    minimumOrder: parsed.data.minimumOrder.toFixed(2),
    deliveryProvider: parsed.data.deliveryProvider,
    pandagoEnabled: parsed.data.pandagoEnabled,
    pathaoEnabled: parsed.data.pathaoEnabled,
    redxEnabled: parsed.data.redxEnabled,
    steadfastEnabled: parsed.data.steadfastEnabled,
    paperflyEnabled: parsed.data.paperflyEnabled,
    ecourierEnabled: parsed.data.ecourierEnabled,
    customEnabled: parsed.data.customEnabled,
  };

  if (formData.has("pandagoApiKey") && parsed.data.pandagoApiKey) {
    updatePayload.pandagoApiKey = parsed.data.pandagoApiKey;
  }
  if (formData.has("pandagoClientSecret") && parsed.data.pandagoClientSecret) {
    updatePayload.pandagoClientSecret = parsed.data.pandagoClientSecret;
  }
  if (formData.has("pandagoWebhookSecret") && parsed.data.pandagoWebhookSecret) {
    updatePayload.pandagoWebhookSecret = parsed.data.pandagoWebhookSecret;
  }
  if (formData.has("pathaoClientSecret") && parsed.data.pathaoClientSecret) {
    updatePayload.pathaoClientSecret = parsed.data.pathaoClientSecret;
  }
  if (formData.has("pathaoPassword") && parsed.data.pathaoPassword) {
    updatePayload.pathaoPassword = parsed.data.pathaoPassword;
  }
  if (formData.has("pathaoWebhookSecret") && parsed.data.pathaoWebhookSecret) {
    updatePayload.pathaoWebhookSecret = parsed.data.pathaoWebhookSecret;
  }
  if (formData.has("redxAccessToken") && parsed.data.redxAccessToken) {
    updatePayload.redxAccessToken = parsed.data.redxAccessToken;
  }
  if (formData.has("redxWebhookSecret") && parsed.data.redxWebhookSecret) {
    updatePayload.redxWebhookSecret = parsed.data.redxWebhookSecret;
  }
  if (formData.has("steadfastApiKey") && parsed.data.steadfastApiKey) {
    updatePayload.steadfastApiKey = parsed.data.steadfastApiKey;
  }
  if (formData.has("steadfastSecretKey") && parsed.data.steadfastSecretKey) {
    updatePayload.steadfastSecretKey = parsed.data.steadfastSecretKey;
  }
  if (formData.has("steadfastWebhookSecret") && parsed.data.steadfastWebhookSecret) {
    updatePayload.steadfastWebhookSecret = parsed.data.steadfastWebhookSecret;
  }
  if (formData.has("paperflyPassword") && parsed.data.paperflyPassword) {
    updatePayload.paperflyPassword = parsed.data.paperflyPassword;
  }
  if (formData.has("paperflyWebhookSecret") && parsed.data.paperflyWebhookSecret) {
    updatePayload.paperflyWebhookSecret = parsed.data.paperflyWebhookSecret;
  }
  if (formData.has("ecourierApiKey") && parsed.data.ecourierApiKey) {
    updatePayload.ecourierApiKey = parsed.data.ecourierApiKey;
  }
  if (formData.has("ecourierApiSecret") && parsed.data.ecourierApiSecret) {
    updatePayload.ecourierApiSecret = parsed.data.ecourierApiSecret;
  }
  if (formData.has("ecourierWebhookSecret") && parsed.data.ecourierWebhookSecret) {
    updatePayload.ecourierWebhookSecret = parsed.data.ecourierWebhookSecret;
  }
  if (formData.has("customApiKey") && parsed.data.customApiKey) {
    updatePayload.customApiKey = parsed.data.customApiKey;
  }
  if (formData.has("customApiSecret") && parsed.data.customApiSecret) {
    updatePayload.customApiSecret = parsed.data.customApiSecret;
  }
  if (formData.has("customWebhookSecret") && parsed.data.customWebhookSecret) {
    updatePayload.customWebhookSecret = parsed.data.customWebhookSecret;
  }

  await settingsRepository.update(updatePayload);
  // Upsert provider-specific configs while preserving any saved secrets.
  try {
    async function saveProviderConfig(
      provider: Parameters<typeof deliveryProviderConfigRepository.upsert>[0],
      enabled: boolean,
      configUpdates: Record<string, unknown>,
    ) {
      const existing = await deliveryProviderConfigRepository.get(provider);
      const mergedConfig = { ...(existing?.config ?? {}), ...configUpdates };
      if (Object.keys(mergedConfig).length > 0 || existing || enabled) {
        await deliveryProviderConfigRepository.upsert(provider, enabled, mergedConfig);
      }
    }

    const pandagoConfig: Record<string, unknown> = {};
    if (formData.has("pandagoBaseUrl")) pandagoConfig.baseUrl = parsed.data.pandagoBaseUrl;
    if (formData.has("pandagoEnvironment")) pandagoConfig.environment = parsed.data.pandagoEnvironment;
    if (formData.has("pandagoApiKey") && parsed.data.pandagoApiKey) pandagoConfig.apiKey = parsed.data.pandagoApiKey;
    if (formData.has("pandagoClientId")) pandagoConfig.clientId = parsed.data.pandagoClientId;
    if (formData.has("pandagoClientSecret") && parsed.data.pandagoClientSecret) pandagoConfig.clientSecret = parsed.data.pandagoClientSecret;
    if (formData.has("pandagoShopId")) pandagoConfig.shopId = parsed.data.pandagoShopId;
    if (formData.has("pandagoPickupLocationId")) pandagoConfig.pickupLocationId = parsed.data.pandagoPickupLocationId;
    if (formData.has("pandagoWebhookSecret") && parsed.data.pandagoWebhookSecret) pandagoConfig.webhookSecret = parsed.data.pandagoWebhookSecret;
    await saveProviderConfig("pandago", parsed.data.pandagoEnabled, pandagoConfig);

    const pathaoConfig: Record<string, unknown> = {};
    if (formData.has("pathaoBaseUrl")) pathaoConfig.baseUrl = parsed.data.pathaoBaseUrl;
    if (formData.has("pathaoEnvironment")) pathaoConfig.environment = parsed.data.pathaoEnvironment;
    if (formData.has("pathaoClientId")) pathaoConfig.clientId = parsed.data.pathaoClientId;
    if (formData.has("pathaoClientSecret") && parsed.data.pathaoClientSecret) pathaoConfig.clientSecret = parsed.data.pathaoClientSecret;
    if (formData.has("pathaoUsername")) pathaoConfig.username = parsed.data.pathaoUsername;
    if (formData.has("pathaoPassword") && parsed.data.pathaoPassword) pathaoConfig.password = parsed.data.pathaoPassword;
    if (formData.has("pathaoStoreId")) pathaoConfig.storeId = parsed.data.pathaoStoreId;
    if (formData.has("pathaoWebhookSecret") && parsed.data.pathaoWebhookSecret) pathaoConfig.webhookSecret = parsed.data.pathaoWebhookSecret;
    await saveProviderConfig("pathao", parsed.data.pathaoEnabled, pathaoConfig);

    const redxConfig: Record<string, unknown> = {};
    if (formData.has("redxBaseUrl")) redxConfig.baseUrl = parsed.data.redxBaseUrl;
    if (formData.has("redxAccessToken") && parsed.data.redxAccessToken) redxConfig.accessToken = parsed.data.redxAccessToken;
    if (formData.has("redxStoreId")) redxConfig.storeId = parsed.data.redxStoreId;
    if (formData.has("redxWebhookSecret") && parsed.data.redxWebhookSecret) redxConfig.webhookSecret = parsed.data.redxWebhookSecret;
    await saveProviderConfig("redx", parsed.data.redxEnabled, redxConfig);

    const steadfastConfig: Record<string, unknown> = {};
    if (formData.has("steadfastBaseUrl")) steadfastConfig.baseUrl = parsed.data.steadfastBaseUrl;
    if (formData.has("steadfastApiKey") && parsed.data.steadfastApiKey) steadfastConfig.apiKey = parsed.data.steadfastApiKey;
    if (formData.has("steadfastSecretKey") && parsed.data.steadfastSecretKey) steadfastConfig.secretKey = parsed.data.steadfastSecretKey;
    if (formData.has("steadfastWebhookSecret") && parsed.data.steadfastWebhookSecret) steadfastConfig.webhookSecret = parsed.data.steadfastWebhookSecret;
    await saveProviderConfig("steadfast", parsed.data.steadfastEnabled, steadfastConfig);

    const paperflyConfig: Record<string, unknown> = {};
    if (formData.has("paperflyBaseUrl")) paperflyConfig.baseUrl = parsed.data.paperflyBaseUrl;
    if (formData.has("paperflyMerchantCode")) paperflyConfig.merchantCode = parsed.data.paperflyMerchantCode;
    if (formData.has("paperflyUsername")) paperflyConfig.username = parsed.data.paperflyUsername;
    if (formData.has("paperflyPassword") && parsed.data.paperflyPassword) paperflyConfig.password = parsed.data.paperflyPassword;
    if (formData.has("paperflyWebhookSecret") && parsed.data.paperflyWebhookSecret) paperflyConfig.webhookSecret = parsed.data.paperflyWebhookSecret;
    await saveProviderConfig("paperfly", parsed.data.paperflyEnabled, paperflyConfig);

    const ecourierConfig: Record<string, unknown> = {};
    if (formData.has("ecourierBaseUrl")) ecourierConfig.baseUrl = parsed.data.ecourierBaseUrl;
    if (formData.has("ecourierApiKey") && parsed.data.ecourierApiKey) ecourierConfig.apiKey = parsed.data.ecourierApiKey;
    if (formData.has("ecourierApiSecret") && parsed.data.ecourierApiSecret) ecourierConfig.apiSecret = parsed.data.ecourierApiSecret;
    if (formData.has("ecourierUserId")) ecourierConfig.userId = parsed.data.ecourierUserId;
    if (formData.has("ecourierWebhookSecret") && parsed.data.ecourierWebhookSecret) ecourierConfig.webhookSecret = parsed.data.ecourierWebhookSecret;
    await saveProviderConfig("ecourier", parsed.data.ecourierEnabled, ecourierConfig);

    const customConfig: Record<string, unknown> = {};
    if (formData.has("customProviderName")) customConfig.providerName = parsed.data.customProviderName;
    if (formData.has("customBaseUrl")) customConfig.baseUrl = parsed.data.customBaseUrl;
    if (formData.has("customCreateEndpoint")) customConfig.createEndpoint = parsed.data.customCreateEndpoint;
    if (formData.has("customStatusEndpoint")) customConfig.statusEndpoint = parsed.data.customStatusEndpoint;
    if (formData.has("customCancelEndpoint")) customConfig.cancelEndpoint = parsed.data.customCancelEndpoint;
    if (formData.has("customAuthType")) customConfig.authType = parsed.data.customAuthType;
    if (formData.has("customApiKey") && parsed.data.customApiKey) customConfig.apiKey = parsed.data.customApiKey;
    if (formData.has("customApiSecret") && parsed.data.customApiSecret) customConfig.apiSecret = parsed.data.customApiSecret;
    if (formData.has("customHeaderName")) customConfig.headerName = parsed.data.customHeaderName;
    if (formData.has("customWebhookSecret") && parsed.data.customWebhookSecret) customConfig.webhookSecret = parsed.data.customWebhookSecret;
    await saveProviderConfig("custom", parsed.data.customEnabled, customConfig);
  } catch (err) {
    console.error("Failed to upsert provider configs", err);
  }

  refreshAdmin(["/admin/delivery"]);
  return { ok: true, message: "Delivery settings saved" };
}

export async function testDeliveryProviderConnectionAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await guard();
  const settings = await settingsRepository.get();
  const providerName = String(formData.get("provider") ?? settings.deliveryProvider) as any;
  const cfg = await deliveryProviderConfigRepository.get(providerName);
  const provider = createDeliveryProvider(settings, providerName, cfg?.config ?? null);
  const result = await provider.testConnection();

  if (result.ok === false) {
    return { error: result.error ?? "Connection test failed." };
  }

  return { ok: true, message: result.message ?? "Connection verified." };
}

export async function savePaymentSettings(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await guard();
  console.log("savePaymentSettings raw FormData", Object.fromEntries(formData.entries()));

  const parsed = paymentSettingsRequest.safeParse({
    cashPaymentEnabled: bool(formData.get("cashPaymentEnabled")),
    bkashEnabled: bool(formData.get("bkashEnabled")),
    bkashNumber: formData.get("bkashNumber") ?? "",
    bkashAccountType: formData.get("bkashAccountType") ?? "Personal",
    bkashDescription: formData.get("bkashDescription") ?? "",
    bkashDisplayName: formData.get("bkashDisplayName") ?? "bKash",
    bkashLogoUrl: formData.get("bkashLogoUrl") ?? "",
    nagadEnabled: bool(formData.get("nagadEnabled")),
    nagadNumber: formData.get("nagadNumber") ?? "",
    nagadAccountType: formData.get("nagadAccountType") ?? "Personal",
    nagadDescription: formData.get("nagadDescription") ?? "",
    nagadDisplayName: formData.get("nagadDisplayName") ?? "Nagad",
    nagadLogoUrl: formData.get("nagadLogoUrl") ?? "",
    rocketEnabled: bool(formData.get("rocketEnabled")),
    rocketNumber: formData.get("rocketNumber") ?? "",
    rocketAccountType: formData.get("rocketAccountType") ?? "Personal",
    rocketDescription: formData.get("rocketDescription") ?? "",
    rocketDisplayName: formData.get("rocketDisplayName") ?? "Rocket",
    rocketLogoUrl: formData.get("rocketLogoUrl") ?? "",
  });
  console.log("savePaymentSettings parsed", parsed);

  if (!parsed.success) return { error: firstIssue(parsed.error) };

  console.log("savePaymentSettings payload", parsed.data);
  await settingsRepository.update(parsed.data);
  const latestSettings = await settingsRepository.get();
  console.log("savePaymentSettings settings after update", latestSettings);
  refreshAdmin(["/admin/payment"]);
  return { ok: true, message: "Payment settings saved" };
}

/* ---------------------------- categories -------------------------------- */

export async function saveCategoryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await guard();
  const id = Number(formData.get("id") ?? 0);
  const parsed = categoryRequest.safeParse({
    name: formData.get("name"),
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: bool(formData.get("isActive")),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const values = { ...parsed.data, slug: slugify(parsed.data.name) };
  if (id > 0) await categoryRepository.update(id, values);
  else await categoryRepository.create(values);

  refreshAdmin(["/admin/categories", "/admin/products"]);
  return { ok: true, message: id > 0 ? "Category updated" : "Category created" };
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await guard();
  await categoryRepository.destroy(Number(formData.get("id")));
  refreshAdmin(["/admin/categories", "/admin/products"]);
}

export async function toggleCategoryAction(formData: FormData): Promise<void> {
  await guard();
  const id = Number(formData.get("id"));
  const category = await categoryRepository.find(id);
  if (category) await categoryRepository.update(id, { isActive: !category.isActive });
  refreshAdmin(["/admin/categories"]);
}

/* ------------------------------ products -------------------------------- */

export async function saveProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await guard();
  const id = Number(formData.get("id") ?? 0);
  const parsed = productRequest.safeParse({
    name: formData.get("name"),
    categoryId: formData.get("categoryId"),
    description: formData.get("description") ?? "",
    imageUrl: formData.get("imageUrl") ?? "",
    price: formData.get("price"),
    isAvailable: bool(formData.get("isAvailable")),
    sortOrder: formData.get("sortOrder") ?? 0,
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const values = {
    name: parsed.data.name,
    categoryId: parsed.data.categoryId,
    description: parsed.data.description,
    imageUrl: parsed.data.imageUrl || null,
    price: parsed.data.price.toFixed(2),
    isAvailable: parsed.data.isAvailable,
    sortOrder: parsed.data.sortOrder,
  };

  if (id > 0) await productRepository.update(id, values);
  else await productRepository.create(values);

  refreshAdmin(["/admin/products"]);
  return { ok: true, message: id > 0 ? "Product updated" : "Product created" };
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await guard();
  await productRepository.destroy(Number(formData.get("id")));
  refreshAdmin(["/admin/products"]);
}

export async function toggleProductAction(formData: FormData): Promise<void> {
  await guard();
  const id = Number(formData.get("id"));
  const product = await productRepository.find(id);
  if (product) await productRepository.update(id, { isAvailable: !product.isAvailable });
  refreshAdmin(["/admin/products"]);
}

/* ------------------------------- orders --------------------------------- */

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  await guard();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");
  if (!ORDER_STATUSES.includes(status as OrderStatus)) return;

  await orderRepository.setStatus(id, status as OrderStatus);
  refreshAdmin(["/admin/orders", "/admin/orders/completed"]);
}

export async function markOrderPaidAction(formData: FormData): Promise<FormState> {
  await guard();
  const id = Number(formData.get("id") ?? 0);
  const order = await orderRepository.find(id);

  if (!order) return { error: "Order not found." };
  if (order.paymentStatus === "paid") {
    return { ok: true, message: "Payment already marked as paid." };
  }

  await orderRepository.update(id, {
    paymentStatus: "paid",
    status: order.status === "cancelled" ? "new" : order.status,
    paidAt: new Date().toISOString().slice(0, 19).replace("T", " "),
    paidBy: 1,
  });
  refreshAdmin(["/admin/orders", "/admin/orders/completed"]);
  return { ok: true, message: "Payment marked as paid successfully." };
}

export async function verifyOrderPaymentAction(formData: FormData): Promise<FormState> {
  await guard();
  const id = Number(formData.get("id") ?? 0);
  const order = await orderRepository.find(id);

  if (!order) return { error: "Order not found." };
  await orderRepository.update(id, {
    paymentStatus: "paid",
    status: order.status === "cancelled" ? "new" : order.status,
    paidAt: new Date().toISOString().slice(0, 19).replace("T", " "),
    paidBy: 1,
  });
  refreshAdmin(["/admin/orders", "/admin/orders/completed"]);
  return { ok: true, message: "Payment verified." };
}

export async function createDeliveryJobAction(formData: FormData): Promise<FormState> {
  await guard();
  const id = Number(formData.get("id") ?? 0);
  if (!id) return { error: "Invalid order selected." };

  const order = await orderRepository.find(id);
  if (!order) return { error: "Order not found." };
  if (order.type !== "delivery") return { error: "Only delivery orders can request a rider." };
  if (order.status === "cancelled") return { error: "Cannot request delivery for a cancelled order." };
  if (order.paymentStatus !== "paid") return { error: "Order payment must be paid before requesting delivery." };

  const existing = await deliveryRepository.findByOrder(id);
  if (existing && ["requested", "rider_assigned", "picked_up", "on_the_way"].includes(existing.status)) {
    return { error: "A delivery job is already active for this order." };
  }

  const result = await deliveryService.createForOrder(id);
  if (!result.ok) return { error: result.error };
  refreshAdmin(["/admin/orders", "/admin/orders?tab=active", "/admin/delivery"]);
  return { ok: true, message: "Delivery request created successfully." };
}

export async function assignManualRiderAction(formData: FormData): Promise<FormState> {
  await guard();
  const jobId = Number(formData.get("jobId") ?? 0);
  const riderName = String(formData.get("riderName") ?? "").trim();
  const riderPhone = String(formData.get("riderPhone") ?? "").trim();
  const vehicleType = String(formData.get("vehicleType") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!jobId) return { error: "Invalid delivery job selected." };
  if (riderName.length < 2) return { error: "Rider name is required." };
  if (riderPhone.length < 6) return { error: "Rider phone is required." };
  if (vehicleType.length < 2) return { error: "Vehicle type is required." };

  const job = await deliveryRepository.find(jobId);
  if (!job) return { error: "Delivery job not found." };
  if (job.status !== "requested") return { error: "Only requested deliveries can be assigned a rider." };

  const order = await orderRepository.find(job.orderId);
  if (!order) return { error: "Order not found." };
  if (order.type !== "delivery") return { error: "Only delivery orders can have a rider assigned." };
  if (order.status === "cancelled") return { error: "Cannot assign a rider to a cancelled order." };
  if (order.paymentStatus !== "paid") return { error: "Order payment must be paid before assigning a rider." };

  await deliveryRepository.update(jobId, {
    status: "rider_assigned",
    riderName,
    riderPhone,
    vehicleType,
    notes: notes || null,
    requestedBy: 1,
    assignedAt: new Date().toISOString().slice(0, 19).replace("T", " "),
  });

  refreshAdmin(["/admin/orders", "/admin/orders?tab=active", "/admin/delivery"]);
  return { ok: true, message: "Manual rider assigned successfully." };
}

const VALID_DELIVERY_TRANSITIONS: Record<string, string[]> = {
  rider_assigned: ["picked_up", "cancelled"],
  picked_up: ["on_the_way", "cancelled"],
  on_the_way: ["delivered", "cancelled"],
  failed: ["requesting"],
};

export async function updateDeliveryStatusAction(formData: FormData): Promise<FormState> {
  await guard();
  const jobId = Number(formData.get("jobId") ?? 0);
  const status = String(formData.get("status") ?? "").trim();
  const failureReason = String(formData.get("failureReason") ?? "").trim();

  if (!jobId) return { error: "Invalid delivery job." };
  if (!["picked_up", "on_the_way", "delivered", "cancelled", "requesting"].includes(status)) {
    return { error: "Invalid delivery status." };
  }

  const job = await deliveryRepository.find(jobId);
  if (!job) return { error: "Delivery job not found." };

  const allowed = VALID_DELIVERY_TRANSITIONS[job.status];
  if (!allowed || !allowed.includes(status)) {
    return { error: "Invalid delivery status transition." };
  }

  const values: Partial<typeof job> = { status };
  if (status === "cancelled" && failureReason) {
    values.failureReason = failureReason;
  }
  if (status === "requesting") {
    values.failureReason = null;
    values.providerJobId = null;
    values.trackingUrl = null;
  }

  await deliveryRepository.update(jobId, values);
  refreshAdmin(["/admin/orders", "/admin/orders?tab=active", "/admin/delivery"]);
  return { ok: true, message: "Delivery status updated." };
}

export async function refreshDeliveryProviderStatusAction(formData: FormData): Promise<FormState> {
  await guard();
  const jobId = Number(formData.get("jobId") ?? 0);
  if (!jobId) return { error: "Invalid delivery job." };

  const job = await deliveryRepository.find(jobId);
  if (!job) return { error: "Delivery job not found." };
  if (job.provider === "manual") {
    return { error: "Manual delivery jobs cannot refresh external provider status." };
  }
  if (!job.providerJobId) {
    return { error: "Missing provider job ID." };
  }

  const settings = await settingsRepository.get();
  const providerConfig = await deliveryProviderConfigRepository.get(job.provider);
  const provider = createDeliveryProvider(settings, job.provider, providerConfig?.config ?? null);
  const result = await provider.refreshStatus({ providerJobId: job.providerJobId, currentStatus: job.status as DeliveryJobStatus });

  if (result.ok === false) {
    return { error: result.error };
  }

  return { ok: true, message: "Delivery status refreshed." };
}

export async function cancelDeliveryProviderAction(formData: FormData): Promise<FormState> {
  await guard();
  const jobId = Number(formData.get("jobId") ?? 0);
  if (!jobId) return { error: "Invalid delivery job." };

  const job = await deliveryRepository.find(jobId);
  if (!job) return { error: "Delivery job not found." };
  if (job.provider === "manual") {
    return { error: "Manual delivery jobs cannot be cancelled via external provider." };
  }
  if (!job.providerJobId) {
    return { error: "Missing provider job ID." };
  }

  const settings = await settingsRepository.get();
  const providerConfig = await deliveryProviderConfigRepository.get(job.provider);
  const provider = createDeliveryProvider(settings, job.provider, providerConfig?.config ?? null);
  const result = await provider.cancelDelivery({ providerJobId: job.providerJobId });

  if (result.ok === false) {
    return { error: result.error };
  }

  return { ok: true, message: "Delivery cancellation requested." };
}

export async function retryDeliveryRequestAction(formData: FormData): Promise<FormState> {
  await guard();
  const jobId = Number(formData.get("jobId") ?? 0);
  if (!jobId) return { error: "Invalid delivery job." };

  const job = await deliveryRepository.find(jobId);
  if (!job) return { error: "Delivery job not found." };
  if (job.status !== "failed") {
    return { error: "Only failed deliveries can be retried." };
  }

  await deliveryRepository.update(jobId, { status: "requesting", failureReason: null, providerJobId: null });
  refreshAdmin(["/admin/orders", "/admin/orders?tab=active", "/admin/delivery"]);
  return { ok: true, message: "Delivery retry requested." };
}

export async function rejectOrderPaymentAction(formData: FormData): Promise<FormState> {
  await guard();
  const id = Number(formData.get("id") ?? 0);
  const order = await orderRepository.find(id);

  if (!order) return { error: "Order not found." };
  await orderRepository.update(id, {
    paymentStatus: "rejected",
    status: order.status === "cancelled" ? "new" : order.status,
  });
  refreshAdmin(["/admin/orders", "/admin/orders/completed"]);
  return { ok: true, message: "Payment rejected." };
}
