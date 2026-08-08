import { db } from "@/db";
import { deliveryProviderConfigs } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { isDeliveryProvider, type DeliveryProviderName } from "@/lib/delivery/providers/factory";

export type DeliveryProviderConfigPayload = Record<string, unknown>;

export interface DeliveryProviderConfigRow {
  id: number;
  provider: DeliveryProviderName;
  enabled: boolean;
  config: DeliveryProviderConfigPayload;
  createdAt: string;
  updatedAt: string;
}

function parseConfigValue(value: string | null | undefined): DeliveryProviderConfigPayload {
  if (!value) return {};

  try {
    return JSON.parse(value) as DeliveryProviderConfigPayload;
  } catch {
    return {};
  }
}

export const deliveryProviderConfigRepository = {
  async getAll(): Promise<DeliveryProviderConfigRow[]> {
    const rows = await db.select().from(deliveryProviderConfigs);
    return rows
      .map((row) => ({
        ...row,
        config: parseConfigValue(row.config as string),
      }))
      .filter((row): row is DeliveryProviderConfigRow => isDeliveryProvider(row.provider));
  },

  async get(provider: string): Promise<DeliveryProviderConfigRow | null> {
    if (!isDeliveryProvider(provider)) return null;
    const [row] = await db.select().from(deliveryProviderConfigs).where(eq(deliveryProviderConfigs.provider, provider)).limit(1);
    if (!row) return null;
    if (!isDeliveryProvider(row.provider)) return null;
    return {
      ...row,
      provider: row.provider,
      config: parseConfigValue(row.config as string),
    };
  },

  async upsert(provider: DeliveryProviderName, enabled: boolean, config: DeliveryProviderConfigPayload) {
    const existing = await this.get(provider);
    const configString = JSON.stringify(config ?? {});

    if (existing) {
      await db
        .update(deliveryProviderConfigs)
        .set({ enabled, config: configString, updatedAt: sql`CURRENT_TIMESTAMP` })
        .where(eq(deliveryProviderConfigs.id, existing.id));

      const [updated] = await db
        .select()
        .from(deliveryProviderConfigs)
        .where(eq(deliveryProviderConfigs.id, existing.id))
        .limit(1);

      return {
        ...updated,
        config: parseConfigValue(updated.config as string),
      };
    }

    await db.insert(deliveryProviderConfigs).values({ provider, enabled, config: configString });
    const [created] = await db
      .select()
      .from(deliveryProviderConfigs)
      .where(eq(deliveryProviderConfigs.provider, provider))
      .limit(1);

    if (!created) {
      throw new Error(`Could not create delivery provider config for ${provider}`);
    }

    return {
      ...created,
      config: parseConfigValue(created.config as string),
    };
  },
};
