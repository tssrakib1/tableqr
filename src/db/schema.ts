import {
  boolean,
  decimal,
  index,
  int,
  longtext,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/** Single-row restaurant configuration (settings id = 1). */
export const settings = mysqlTable("settings", {
  id: int("id").primaryKey().default(1),
  restaurantName: varchar("restaurant_name", { length: 255 }).notNull().default("My Restaurant"),
  tagline: varchar("tagline", { length: 255 }).notNull().default("Fresh food, fast service"),
  logoUrl: text("logo_url"),
  coverUrl: text("cover_url"),
  address: varchar("address", { length: 255 }).notNull().default(""),
  phone: varchar("phone", { length: 50 }).notNull().default(""),
  businessHours: varchar("business_hours", { length: 255 }).notNull().default("11:00 AM - 11:00 PM"),
  themeColor: varchar("theme_color", { length: 50 }).notNull().default("#e11d48"),
  currency: varchar("currency", { length: 10 }).notNull().default("BDT"),
  currencySymbol: varchar("currency_symbol", { length: 10 }).notNull().default("৳"),

  deliveryEnabled: boolean("delivery_enabled").notNull().default(true),
  deliveryCharge: decimal("delivery_charge", { precision: 10, scale: 2 }).notNull().default("60"),
  minimumOrder: decimal("minimum_order", { precision: 10, scale: 2 }).notNull().default("200"),
  deliveryProvider: varchar("delivery_provider", { length: 50 }).notNull().default("manual"),
  providerDisplayName: varchar("provider_display_name", { length: 255 }).notNull().default(""),
  providerAccountId: varchar("provider_account_id", { length: 255 }).notNull().default(""),
  providerApiKey: varchar("provider_api_key", { length: 255 }).notNull().default(""),
  providerApiSecret: varchar("provider_api_secret", { length: 255 }).notNull().default(""),
  providerEndpoint: text("provider_endpoint"),
  pandagoEnabled: boolean("pandago_enabled").notNull().default(false),
  pandagoEnvironment: varchar("pandago_environment", { length: 50 }).notNull().default("sandbox"),
  pandagoApiKey: varchar("pandago_api_key", { length: 255 }).notNull().default(""),
  pandagoBaseUrl: text("pandago_base_url"),
  pandagoClientId: varchar("pandago_client_id", { length: 255 }).notNull().default(""),
  pandagoClientSecret: varchar("pandago_client_secret", { length: 255 }).notNull().default(""),
  pandagoShopId: varchar("pandago_shop_id", { length: 255 }).notNull().default(""),
  pandagoPickupLocationId: varchar("pandago_pickup_location_id", { length: 255 }).notNull().default(""),
  pandagoWebhookSecret: varchar("pandago_webhook_secret", { length: 255 }).notNull().default(""),
  pandagoPickupName: varchar("pandago_pickup_name", { length: 255 }).notNull().default(""),
  pandagoPickupPhone: varchar("pandago_pickup_phone", { length: 100 }).notNull().default(""),
  pandagoPickupAddress: text("pandago_pickup_address"),
  pandagoPickupLatitude: varchar("pandago_pickup_latitude", { length: 32 }).notNull().default(""),
  pandagoPickupLongitude: varchar("pandago_pickup_longitude", { length: 32 }).notNull().default(""),

  pathaoEnabled: boolean("pathao_enabled").notNull().default(false),
  pathaoEnvironment: varchar("pathao_environment", { length: 50 }).notNull().default("sandbox"),
  pathaoBaseUrl: text("pathao_base_url"),
  pathaoClientId: varchar("pathao_client_id", { length: 255 }).notNull().default(""),
  pathaoClientSecret: varchar("pathao_client_secret", { length: 255 }).notNull().default(""),
  pathaoUsername: varchar("pathao_username", { length: 255 }).notNull().default(""),
  pathaoPassword: varchar("pathao_password", { length: 255 }).notNull().default(""),
  pathaoStoreId: varchar("pathao_store_id", { length: 255 }).notNull().default(""),
  pathaoWebhookSecret: varchar("pathao_webhook_secret", { length: 255 }).notNull().default(""),

  redxEnabled: boolean("redx_enabled").notNull().default(false),
  redxBaseUrl: text("redx_base_url"),
  redxAccessToken: varchar("redx_access_token", { length: 255 }).notNull().default(""),
  redxStoreId: varchar("redx_store_id", { length: 255 }).notNull().default(""),
  redxWebhookSecret: varchar("redx_webhook_secret", { length: 255 }).notNull().default(""),

  steadfastEnabled: boolean("steadfast_enabled").notNull().default(false),
  steadfastBaseUrl: text("steadfast_base_url"),
  steadfastApiKey: varchar("steadfast_api_key", { length: 255 }).notNull().default(""),
  steadfastSecretKey: varchar("steadfast_secret_key", { length: 255 }).notNull().default(""),
  steadfastWebhookSecret: varchar("steadfast_webhook_secret", { length: 255 }).notNull().default(""),

  paperflyEnabled: boolean("paperfly_enabled").notNull().default(false),
  paperflyBaseUrl: text("paperfly_base_url"),
  paperflyMerchantCode: varchar("paperfly_merchant_code", { length: 255 }).notNull().default(""),
  paperflyUsername: varchar("paperfly_username", { length: 255 }).notNull().default(""),
  paperflyPassword: varchar("paperfly_password", { length: 255 }).notNull().default(""),
  paperflyWebhookSecret: varchar("paperfly_webhook_secret", { length: 255 }).notNull().default(""),

  ecourierEnabled: boolean("ecourier_enabled").notNull().default(false),
  ecourierBaseUrl: text("ecourier_base_url"),
  ecourierApiKey: varchar("ecourier_api_key", { length: 255 }).notNull().default(""),
  ecourierApiSecret: varchar("ecourier_api_secret", { length: 255 }).notNull().default(""),
  ecourierUserId: varchar("ecourier_user_id", { length: 255 }).notNull().default(""),
  ecourierWebhookSecret: varchar("ecourier_webhook_secret", { length: 255 }).notNull().default(""),

  customEnabled: boolean("custom_enabled").notNull().default(false),
  customProviderName: varchar("custom_provider_name", { length: 255 }).notNull().default(""),
  customBaseUrl: text("custom_base_url"),
  customCreateEndpoint: text("custom_create_endpoint"),
  customStatusEndpoint: text("custom_status_endpoint"),
  customCancelEndpoint: text("custom_cancel_endpoint"),
  customAuthType: varchar("custom_auth_type", { length: 100 }).notNull().default(""),
  customApiKey: varchar("custom_api_key", { length: 255 }).notNull().default(""),
  customApiSecret: varchar("custom_api_secret", { length: 255 }).notNull().default(""),
  customHeaderName: varchar("custom_header_name", { length: 255 }).notNull().default(""),
  customWebhookSecret: varchar("custom_webhook_secret", { length: 255 }).notNull().default(""),

  cashPaymentEnabled: boolean("cash_payment_enabled").notNull().default(true),
  bkashEnabled: boolean("bkash_enabled").notNull().default(false),
  bkashNumber: varchar("bkash_number", { length: 50 }).notNull().default(""),
  bkashAccountType: varchar("bkash_account_type", { length: 50 }).notNull().default("Personal"),
  bkashDescription: varchar("bkash_description", { length: 255 }).notNull().default(""),
  bkashDisplayName: varchar("bkash_display_name", { length: 255 }).notNull().default("bKash"),
  bkashLogoUrl: text("bkash_logo_url"),
  nagadEnabled: boolean("nagad_enabled").notNull().default(false),
  nagadNumber: varchar("nagad_number", { length: 50 }).notNull().default(""),
  nagadAccountType: varchar("nagad_account_type", { length: 50 }).notNull().default("Personal"),
  nagadDescription: varchar("nagad_description", { length: 255 }).notNull().default(""),
  nagadDisplayName: varchar("nagad_display_name", { length: 255 }).notNull().default("Nagad"),
  nagadLogoUrl: text("nagad_logo_url"),
  rocketEnabled: boolean("rocket_enabled").notNull().default(false),
  rocketNumber: varchar("rocket_number", { length: 50 }).notNull().default(""),
  rocketAccountType: varchar("rocket_account_type", { length: 50 }).notNull().default("Personal"),
  rocketDescription: varchar("rocket_description", { length: 255 }).notNull().default(""),
  rocketDisplayName: varchar("rocket_display_name", { length: 255 }).notNull().default("Rocket"),
  rocketLogoUrl: text("rocket_logo_url"),

  adminPasswordHash: varchar("admin_password_hash", { length: 255 }).notNull().default(""),

  updatedAt: timestamp("updated_at", { mode: "string" }).notNull().defaultNow(),
});

export const categories = mysqlTable(
  "categories",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull(),
    sortOrder: int("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { mode: "string" }).notNull().defaultNow(),
  },
  (table) => [index("categories_sort_idx").on(table.sortOrder)],
);

export const products = mysqlTable(
  "products",
  {
    id: int("id").autoincrement().primaryKey(),
    categoryId: int("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    description: varchar("description", { length: 2048 }).notNull().default(""),
    imageUrl: varchar("image_url", { length: 2048 }),
    price: decimal("price", { precision: 10, scale: 2 }).notNull().default("0"),
    isAvailable: boolean("is_available").notNull().default(true),
    sortOrder: int("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { mode: "string" }).notNull().defaultNow(),
  },
  (table) => [index("products_category_idx").on(table.categoryId)],
);

/** Uploaded media stored in the database (base64) so it survives redeploys. */
export const media = mysqlTable("media", {
  id: int("id").autoincrement().primaryKey(),
  mimeType: varchar("mime_type", { length: 255 }).notNull(),
  data: longtext("data").notNull(),
  createdAt: timestamp("created_at", { mode: "string" }).notNull().defaultNow(),
});

export const orders = mysqlTable(
  "orders",
  {
    id: int("id").autoincrement().primaryKey(),
    orderNumber: int("order_number").notNull(),
    type: varchar("type", { length: 50 }).notNull(),
    tableNumber: varchar("table_number", { length: 50 }),
    customerName: varchar("customer_name", { length: 255 }).notNull().default(""),
    customerPhone: varchar("customer_phone", { length: 50 }).notNull().default(""),
    address: varchar("address", { length: 255 }),
    note: text("note"),
    subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
    deliveryCharge: decimal("delivery_charge", { precision: 10, scale: 2 }).notNull().default("0"),
    total: decimal("total", { precision: 10, scale: 2 }).notNull(),
    paymentStatus: varchar("payment_status", { length: 50 }).notNull().default("unpaid"),
    status: varchar("status", { length: 50 }).notNull().default("new"),
    paymentMethod: varchar("payment_method", { length: 50 }).notNull().default("cash"),
    paymentSenderNumber: varchar("payment_sender_number", { length: 50 }),
    paymentTransactionId: varchar("payment_transaction_id", { length: 255 }),
    paymentNote: text("payment_note"),
    paidAt: timestamp("paid_at", { mode: "string" }),
    paidBy: int("paid_by"),
    invoiceId: varchar("invoice_id", { length: 255 }),
    transactionId: varchar("transaction_id", { length: 255 }),
    publicToken: varchar("public_token", { length: 255 }).notNull(),
    completedAt: timestamp("completed_at", { mode: "string" }),
    createdAt: timestamp("created_at", { mode: "string" }).notNull().defaultNow(),
  },
  (table) => [
    index("orders_created_idx").on(table.createdAt),
    index("orders_status_idx").on(table.status),
  ],
);

export const deliveryJobs = mysqlTable(
  "delivery_jobs",
  {
    id: int("id").autoincrement().primaryKey(),
    orderId: int("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    provider: varchar("provider", { length: 50 }).notNull().default("manual"),
    providerJobId: varchar("provider_job_id", { length: 255 }),
    status: varchar("status", { length: 50 }).notNull().default("requested"),
    riderName: varchar("rider_name", { length: 255 }),
    riderPhone: varchar("rider_phone", { length: 50 }),
    trackingUrl: varchar("tracking_url", { length: 2048 }),
    vehicleType: varchar("vehicle_type", { length: 100 }),
    requestedBy: int("requested_by"),
    assignedAt: timestamp("assigned_at", { mode: "string" }),
    failureReason: text("failure_reason"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { mode: "string" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "string" }).notNull().defaultNow(),
  },
  (table) => [
    index("delivery_jobs_order_idx").on(table.orderId),
    index("delivery_jobs_status_idx").on(table.status),
  ],
);

export const deliveryProviderConfigs = mysqlTable(
  "delivery_provider_configs",
  {
    id: int("id").autoincrement().primaryKey(),
    provider: varchar("provider", { length: 50 }).notNull(),
    enabled: boolean("enabled").notNull().default(false),
    config: text("config").notNull(),
    createdAt: timestamp("created_at", { mode: "string" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "string" }).notNull().defaultNow(),
  },
  (table) => [index("delivery_provider_configs_provider_idx").on(table.provider)],
);

export const orderItems = mysqlTable(
  "order_items",
  {
    id: int("id").autoincrement().primaryKey(),
    orderId: int("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: int("product_id"),
    name: varchar("name", { length: 255 }).notNull(),
    unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
    quantity: int("quantity").notNull().default(1),
    note: text("note"),
    lineTotal: decimal("line_total", { precision: 10, scale: 2 }).notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)],
);

export type Settings = typeof settings.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type DeliveryJob = typeof deliveryJobs.$inferSelect;
