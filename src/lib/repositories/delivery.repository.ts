import { db } from "@/db";
import { deliveryJobs, orders, type DeliveryJob } from "@/db/schema";
import { desc, eq, inArray, sql } from "drizzle-orm";

export const DELIVERY_JOB_STATUSES = [
  "requested",
  "rider_assigned",
  "picked_up",
  "on_the_way",
  "delivered",
  "cancelled",
  "failed",
  "requesting",
] as const;
export type DeliveryJobStatus = (typeof DELIVERY_JOB_STATUSES)[number];

export const ACTIVE_DELIVERY_JOB_STATUSES = [
  "requested",
  "rider_assigned",
  "picked_up",
  "on_the_way",
] as const;
export type ActiveDeliveryJobStatus = (typeof ACTIVE_DELIVERY_JOB_STATUSES)[number];

export type DeliveryJobWithOrder = DeliveryJob & {
  orderNumber: number;
  customerName: string;
  customerPhone: string;
  address: string | null;
  orderStatus: string;
  paymentStatus: string;
  orderType: string;
  orderTotal: string;
};

export type DeliveryStatusSummary = {
  total: number;
  requested: number;
  riderAssigned: number;
  pickedUp: number;
  onTheWay: number;
  delivered: number;
  cancelled: number;
  failed: number;
  manual: number;
  pandago: number;
};

export const deliveryRepository = {
  async create(orderId: number, provider: string = "manual", values?: Partial<DeliveryJob>): Promise<DeliveryJob> {
    const payload = { orderId, provider, status: "requested", ...values };
    await db.insert(deliveryJobs).values(payload);
    const [job] = await db
      .select()
      .from(deliveryJobs)
      .where(eq(deliveryJobs.orderId, orderId))
      .orderBy(desc(deliveryJobs.id))
      .limit(1);
    if (!job) {
      throw new Error("Could not create delivery job");
    }
    return job;
  },

  async find(id: number): Promise<DeliveryJob | undefined> {
    const [job] = await db.select().from(deliveryJobs).where(eq(deliveryJobs.id, id)).limit(1);
    return job;
  },

  async findByOrder(orderId: number): Promise<DeliveryJob | undefined> {
    const [job] = await db
      .select()
      .from(deliveryJobs)
      .where(eq(deliveryJobs.orderId, orderId))
      .orderBy(desc(deliveryJobs.id))
      .limit(1);
    return job;
  },

  async findByProviderJobId(providerJobId: string): Promise<DeliveryJob | undefined> {
    const [job] = await db
      .select()
      .from(deliveryJobs)
      .where(eq(deliveryJobs.providerJobId, providerJobId))
      .limit(1);
    return job;
  },

  async findLatestByOrderIds(orderIds: number[]): Promise<DeliveryJob[]> {
    if (orderIds.length === 0) return [];
    return db
      .select()
      .from(deliveryJobs)
      .where(inArray(deliveryJobs.orderId, orderIds))
      .orderBy(desc(deliveryJobs.id));
  },

  async findWithOrder(id: number): Promise<DeliveryJobWithOrder | undefined> {
    const [job] = await db
      .select({
        id: deliveryJobs.id,
        orderId: deliveryJobs.orderId,
        status: deliveryJobs.status,
        provider: deliveryJobs.provider,
        providerJobId: deliveryJobs.providerJobId,
        riderName: deliveryJobs.riderName,
        riderPhone: deliveryJobs.riderPhone,
        trackingUrl: deliveryJobs.trackingUrl,
        vehicleType: deliveryJobs.vehicleType,
        requestedBy: deliveryJobs.requestedBy,
        assignedAt: deliveryJobs.assignedAt,
        failureReason: deliveryJobs.failureReason,
        notes: deliveryJobs.notes,
        createdAt: deliveryJobs.createdAt,
        updatedAt: deliveryJobs.updatedAt,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        customerPhone: orders.customerPhone,
        address: orders.address,
        orderStatus: orders.status,
        paymentStatus: orders.paymentStatus,
        orderType: orders.type,
        orderTotal: orders.total,
      })
      .from(deliveryJobs)
      .innerJoin(orders, eq(deliveryJobs.orderId, orders.id))
      .where(eq(deliveryJobs.id, id))
      .limit(1);

    return job;
  },

  async update(id: number, values: Partial<DeliveryJob>): Promise<void> {
    await db
      .update(deliveryJobs)
      .set({
        ...values,
        updatedAt: new Date().toISOString().slice(0, 19).replace("T", " "),
      })
      .where(eq(deliveryJobs.id, id));
  },

  async listWithOrders(): Promise<DeliveryJobWithOrder[]> {
    const rows = await db
      .select({
        id: deliveryJobs.id,
        orderId: deliveryJobs.orderId,
        status: deliveryJobs.status,
        provider: deliveryJobs.provider,
        providerJobId: deliveryJobs.providerJobId,
        riderName: deliveryJobs.riderName,
        riderPhone: deliveryJobs.riderPhone,
        trackingUrl: deliveryJobs.trackingUrl,
        vehicleType: deliveryJobs.vehicleType,
        requestedBy: deliveryJobs.requestedBy,
        assignedAt: deliveryJobs.assignedAt,
        failureReason: deliveryJobs.failureReason,
        notes: deliveryJobs.notes,
        createdAt: deliveryJobs.createdAt,
        updatedAt: deliveryJobs.updatedAt,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        customerPhone: orders.customerPhone,
        address: orders.address,
        orderStatus: orders.status,
        paymentStatus: orders.paymentStatus,
        orderType: orders.type,
        orderTotal: orders.total,
      })
      .from(deliveryJobs)
      .innerJoin(orders, eq(deliveryJobs.orderId, orders.id))
      .orderBy(desc(deliveryJobs.createdAt));

    return rows;
  },

  async statusSummary(): Promise<DeliveryStatusSummary> {
    const [summary] = await db
      .select({
        total: sql<number>`count(*)`,
        requested: sql<number>`sum(case when ${deliveryJobs.status} = 'requested' then 1 else 0 end)`,
        riderAssigned: sql<number>`sum(case when ${deliveryJobs.status} = 'rider_assigned' then 1 else 0 end)`,
        pickedUp: sql<number>`sum(case when ${deliveryJobs.status} = 'picked_up' then 1 else 0 end)`,
        onTheWay: sql<number>`sum(case when ${deliveryJobs.status} = 'on_the_way' then 1 else 0 end)`,
        delivered: sql<number>`sum(case when ${deliveryJobs.status} = 'delivered' then 1 else 0 end)`,
        cancelled: sql<number>`sum(case when ${deliveryJobs.status} = 'cancelled' then 1 else 0 end)`,
        failed: sql<number>`sum(case when ${deliveryJobs.status} = 'failed' then 1 else 0 end)`,
        manual: sql<number>`sum(case when ${deliveryJobs.provider} = 'manual' then 1 else 0 end)`,
        pandago: sql<number>`sum(case when ${deliveryJobs.provider} = 'pandago' then 1 else 0 end)`,
      })
      .from(deliveryJobs);

    return {
      total: Number(summary?.total ?? 0),
      requested: Number(summary?.requested ?? 0),
      riderAssigned: Number(summary?.riderAssigned ?? 0),
      pickedUp: Number(summary?.pickedUp ?? 0),
      onTheWay: Number(summary?.onTheWay ?? 0),
      delivered: Number(summary?.delivered ?? 0),
      cancelled: Number(summary?.cancelled ?? 0),
      failed: Number(summary?.failed ?? 0),
      manual: Number(summary?.manual ?? 0),
      pandago: Number(summary?.pandago ?? 0),
    };
  },
};
