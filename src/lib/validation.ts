import { z } from "zod";

/** Form-request style validation schemas. */

export const categoryRequest = z.object({
  name: z.string().trim().min(2, "Category name is required").max(60),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.coerce.boolean().default(true),
});

export const productRequest = z.object({
  name: z.string().trim().min(2, "Product name is required").max(120),
  categoryId: z.coerce.number().int().positive("Select a category"),
  description: z.string().trim().max(400).default(""),
  imageUrl: z.string().trim().max(2000).optional().or(z.literal("")),
  price: z.coerce.number().min(0, "Price must be positive"),
  isAvailable: z.coerce.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

const imageUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => {
    if (value === "") return true;
    if (/^\/api\/media\/[1-9]\d*$/.test(value)) return true;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a valid HTTP/HTTPS URL or internal /api/media/<id> path");

export const restaurantSettingsRequest = z.object({
  restaurantName: z.string().trim().min(2).max(80),
  tagline: z.string().trim().max(120).default(""),
  logoUrl: imageUrlSchema,
  coverUrl: imageUrlSchema,
  address: z.string().trim().max(240).default(""),
  phone: z.string().trim().max(40).default(""),
  businessHours: z.string().trim().max(80).default(""),
  themeColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #e11d48"),
  currencySymbol: z.string().trim().min(1).max(4),
});

export const deliverySettingsRequest = z.object({
  deliveryEnabled: z.coerce.boolean().default(false),
  deliveryCharge: z.coerce.number().min(0),
  minimumOrder: z.coerce.number().min(0),
  deliveryProvider: z.enum(["manual", "pandago", "pathao", "redx", "steadfast", "paperfly", "ecourier", "custom"]).default("manual"),

  pandagoEnabled: z.coerce.boolean().default(false),
  pandagoEnvironment: z.enum(["sandbox", "production"]).default("sandbox"),
  pandagoApiKey: z.string().trim().max(1024).default(""),
  pandagoBaseUrl: z.string().trim().url().default("https://api.pandago.com"),
  pandagoClientId: z.string().trim().max(255).default(""),
  pandagoClientSecret: z.string().trim().max(1024).default(""),
  pandagoShopId: z.string().trim().max(255).default(""),
  pandagoPickupLocationId: z.string().trim().max(255).default(""),
  pandagoWebhookSecret: z.string().trim().max(1024).default(""),
  pandagoPickupName: z.string().trim().max(255).default(""),
  pandagoPickupPhone: z.string().trim().max(100).default(""),
  pandagoPickupAddress: z.string().trim().max(2048).default(""),
  pandagoPickupLatitude: z.string().trim().max(32).default(""),
  pandagoPickupLongitude: z.string().trim().max(32).default(""),

  pathaoEnabled: z.coerce.boolean().default(false),
  pathaoEnvironment: z.enum(["sandbox", "production"]).default("sandbox"),
  pathaoBaseUrl: z.string().trim().url().optional().or(z.literal("")),
  pathaoClientId: z.string().trim().max(255).default(""),
  pathaoClientSecret: z.string().trim().max(1024).default(""),
  pathaoUsername: z.string().trim().max(255).default(""),
  pathaoPassword: z.string().trim().max(1024).default(""),
  pathaoStoreId: z.string().trim().max(255).default(""),
  pathaoWebhookSecret: z.string().trim().max(1024).default(""),

  redxEnabled: z.coerce.boolean().default(false),
  redxBaseUrl: z.string().trim().url().optional().or(z.literal("")),
  redxAccessToken: z.string().trim().max(1024).default(""),
  redxStoreId: z.string().trim().max(255).default(""),
  redxWebhookSecret: z.string().trim().max(1024).default(""),

  steadfastEnabled: z.coerce.boolean().default(false),
  steadfastBaseUrl: z.string().trim().url().optional().or(z.literal("")),
  steadfastApiKey: z.string().trim().max(1024).default(""),
  steadfastSecretKey: z.string().trim().max(1024).default(""),
  steadfastWebhookSecret: z.string().trim().max(1024).default(""),

  paperflyEnabled: z.coerce.boolean().default(false),
  paperflyBaseUrl: z.string().trim().url().optional().or(z.literal("")),
  paperflyMerchantCode: z.string().trim().max(255).default(""),
  paperflyUsername: z.string().trim().max(255).default(""),
  paperflyPassword: z.string().trim().max(1024).default(""),
  paperflyWebhookSecret: z.string().trim().max(1024).default(""),

  ecourierEnabled: z.coerce.boolean().default(false),
  ecourierBaseUrl: z.string().trim().url().optional().or(z.literal("")),
  ecourierApiKey: z.string().trim().max(1024).default(""),
  ecourierApiSecret: z.string().trim().max(1024).default(""),
  ecourierUserId: z.string().trim().max(255).default(""),
  ecourierWebhookSecret: z.string().trim().max(1024).default(""),

  customEnabled: z.coerce.boolean().default(false),
  customProviderName: z.string().trim().max(255).default(""),
  customBaseUrl: z.string().trim().url().optional().or(z.literal("")),
  customCreateEndpoint: z.string().trim().max(2048).optional().or(z.literal("")),
  customStatusEndpoint: z.string().trim().max(2048).optional().or(z.literal("")),
  customCancelEndpoint: z.string().trim().max(2048).optional().or(z.literal("")),
  customAuthType: z.string().trim().max(100).default(""),
  customApiKey: z.string().trim().max(1024).default(""),
  customApiSecret: z.string().trim().max(1024).default(""),
  customHeaderName: z.string().trim().max(255).default(""),
  customWebhookSecret: z.string().trim().max(1024).default(""),

  providerDisplayName: z.string().trim().max(255).default(""),
  providerAccountId: z.string().trim().max(255).default(""),
  providerApiKey: z.string().trim().max(1024).default(""),
  providerApiSecret: z.string().trim().max(1024).default(""),
  providerEndpoint: z.string().trim().max(2048).optional().or(z.literal("")),
});

export const paymentSettingsRequest = z.object({
  cashPaymentEnabled: z.coerce.boolean().default(true),
  bkashEnabled: z.coerce.boolean().default(false),
  bkashNumber: z.string().trim().max(50).default(""),
  bkashAccountType: z.string().trim().max(50).default("Personal"),
  bkashDescription: z.string().trim().max(255).default(""),
  bkashDisplayName: z.string().trim().max(255).default("bKash"),
  bkashLogoUrl: imageUrlSchema,
  nagadEnabled: z.coerce.boolean().default(false),
  nagadNumber: z.string().trim().max(50).default(""),
  nagadAccountType: z.string().trim().max(50).default("Personal"),
  nagadDescription: z.string().trim().max(255).default(""),
  nagadDisplayName: z.string().trim().max(255).default("Nagad"),
  nagadLogoUrl: imageUrlSchema,
  rocketEnabled: z.coerce.boolean().default(false),
  rocketNumber: z.string().trim().max(50).default(""),
  rocketAccountType: z.string().trim().max(50).default("Personal"),
  rocketDescription: z.string().trim().max(255).default(""),
  rocketDisplayName: z.string().trim().max(255).default("Rocket"),
  rocketLogoUrl: imageUrlSchema,
});

export const checkoutItemRequest = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(50),
  note: z.string().trim().max(200).optional().default(""),
});

export const checkoutRequest = z
  .object({
    type: z.enum(["dine_in", "delivery"]),
    tableNumber: z.string().trim().max(20).optional().default(""),
    customerName: z.string().trim().max(80).optional().default(""),
    customerPhone: z.string().trim().max(20).optional().default(""),
    address: z.string().trim().max(300).optional().default(""),
    note: z.string().trim().max(300).optional().default(""),
    paymentMethod: z.enum(["cash", "bkash", "nagad", "rocket"]).optional().default("cash"),
    paymentSenderNumber: z.string().trim().max(50).optional().default(""),
    paymentTransactionId: z.string().trim().max(255).optional().default(""),
    paymentNote: z.string().trim().max(300).optional().default(""),
    items: z.array(checkoutItemRequest).min(1, "Your cart is empty"),
  })
  .superRefine((value, ctx) => {
    if (value.type === "delivery") {
      if (!value.customerName || value.customerName.length < 2) {
        ctx.addIssue({ code: "custom", path: ["customerName"], message: "Name is required" });
      }
      if (!value.customerPhone || value.customerPhone.length < 6) {
        ctx.addIssue({ code: "custom", path: ["customerPhone"], message: "Phone is required" });
      }
      if (!value.address || value.address.length < 6) {
        ctx.addIssue({ code: "custom", path: ["address"], message: "Delivery address is required" });
      }
    }

    if (value.paymentMethod !== "cash") {
      if (!value.paymentSenderNumber || value.paymentSenderNumber.trim().length < 6) {
        ctx.addIssue({
          code: "custom",
          path: ["paymentSenderNumber"],
          message: "Sender number is required for mobile payment",
        });
      }
      if (!value.paymentTransactionId || value.paymentTransactionId.trim().length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["paymentTransactionId"],
          message: "Transaction ID is required for mobile payment",
        });
      }
    }
  });

export type CheckoutInput = z.infer<typeof checkoutRequest>;
