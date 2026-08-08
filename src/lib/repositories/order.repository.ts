import { db } from "@/db";
import { orderItems, orders, type Order, type OrderItem } from "@/db/schema";
import { and, asc, desc, eq, gte, inArray, sql } from "drizzle-orm";

export type NewOrder = typeof orders.$inferInsert;
export type NewOrderItem = Omit<typeof orderItems.$inferInsert, "orderId">;
export type OrderWithItems = Order & { items: OrderItem[] };

export const ORDER_STATUSES = ["new", "preparing", "completed", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Orders still needing the owner's attention. */
export const ACTIVE_STATUSES: OrderStatus[] = ["new", "preparing"];

export const orderRepository = {
  async nextOrderNumber(): Promise<number> {
    const [row] = await db
      .select({ max: sql<number | null>`max(${orders.orderNumber})` })
      .from(orders);
    return (row?.max ?? 1000) + 1;
  },

  async create(order: NewOrder, items: NewOrderItem[]): Promise<OrderWithItems> {
    return db.transaction(async (tx) => {
      await tx.insert(orders).values(order);
      const [created] = await tx
        .select()
        .from(orders)
        .where(eq(orders.orderNumber, order.orderNumber))
        .limit(1);
      const createdId = created?.id ?? 0;
      if (!createdId) {
        throw new Error("Could not create order record");
      }
      await tx.insert(orderItems).values(items.map((item) => ({ ...item, orderId: createdId })));
      const insertedItems = await tx
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, createdId))
        .orderBy(asc(orderItems.id));
      return { ...created, items: insertedItems };
    });
  },

  async find(id: number): Promise<OrderWithItems | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) return undefined;
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, id))
      .orderBy(asc(orderItems.id));
    return { ...order, items };
  },

  async findByInvoice(invoiceId: string): Promise<Order | undefined> {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.invoiceId, invoiceId))
      .limit(1);
    return order;
  },

  async update(id: number, values: Partial<NewOrder>): Promise<void> {
    await db.update(orders).set(values).where(eq(orders.id, id));
  },

  async setStatus(id: number, status: OrderStatus): Promise<void> {
    await db
      .update(orders)
      .set({
        status,
        completedAt: status === "completed" ? new Date().toISOString().slice(0, 19).replace("T", " ") : null,
      })
      .where(eq(orders.id, id));
  },

  recent(limit = 15): Promise<Order[]> {
    return db.select().from(orders).orderBy(desc(orders.createdAt)).limit(limit);
  },

  /** Board query: only paid orders reach the admin queue, oldest first. */
  async board(
    tab: "active" | "completed" | "cancelled" | "all",
    limit = 200,
  ): Promise<OrderWithItems[]> {
    const filters = [] as ReturnType<typeof and>[];
    if (tab === "active") filters.push(inArray(orders.status, ACTIVE_STATUSES));
    if (tab === "completed") filters.push(eq(orders.status, "completed"));
    if (tab === "cancelled") filters.push(eq(orders.status, "cancelled"));

    const rows = await db
      .select()
      .from(orders)
      .where(and(...filters))
      .orderBy(tab === "active" ? asc(orders.createdAt) : desc(orders.createdAt))
      .limit(limit);

    if (rows.length === 0) return [];
    const ids = rows.map((row) => row.id);
    const lines = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, ids))
      .orderBy(asc(orderItems.id));

    return rows.map((row) => ({
      ...row,
      items: lines.filter((line) => line.orderId === row.id),
    }));
  },

  async tabCounts(): Promise<{ active: number; completed: number; cancelled: number; all: number }> {
    const [row] = await db
      .select({
        active: sql<number>`sum(case when ${orders.status} in ('new','preparing') then 1 else 0 end)`,
        completed: sql<number>`sum(case when ${orders.status} = 'completed' then 1 else 0 end)`,
        cancelled: sql<number>`sum(case when ${orders.status} = 'cancelled' then 1 else 0 end)`,
        all: sql<number>`count(*)`,
      })
      .from(orders);

    return row ?? { active: 0, completed: 0, cancelled: 0, all: 0 };
  },

  async stats(): Promise<{
    todayOrders: number;
    todaySales: number;
    totalOrders: number;
    totalRevenue: number;
    dineIn: number;
    delivery: number;
    activeOrders: number;
    completedOrders: number;
  }> {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const startIso = startOfDay.toISOString().slice(0, 19).replace("T", " ");

    const [today] = await db
      .select({
        count: sql<number>`count(*)`,
        sum: sql<string>`coalesce(sum(case when ${orders.paymentStatus} = 'paid' then ${orders.total} else 0 end), 0)`,
      })
      .from(orders)
      .where(gte(orders.createdAt, startIso));

    const [all] = await db
      .select({
        count: sql<number>`count(*)`,
        sum: sql<string>`coalesce(sum(case when ${orders.paymentStatus} = 'paid' then ${orders.total} else 0 end), 0)`,
        dineIn: sql<number>`sum(case when ${orders.type} = 'dine_in' then 1 else 0 end)`,
        delivery: sql<number>`sum(case when ${orders.type} = 'delivery' then 1 else 0 end)`,
        active: sql<number>`sum(case when ${orders.paymentStatus} = 'paid' and ${orders.status} in ('new','preparing') then 1 else 0 end)`,
        completed: sql<number>`sum(case when ${orders.status} = 'completed' then 1 else 0 end)`,
      })
      .from(orders);

    return {
      todayOrders: today?.count ?? 0,
      todaySales: Number(today?.sum ?? 0),
      totalOrders: all?.count ?? 0,
      totalRevenue: Number(all?.sum ?? 0),
      dineIn: all?.dineIn ?? 0,
      delivery: all?.delivery ?? 0,
      activeOrders: all?.active ?? 0,
      completedOrders: all?.completed ?? 0,
    };
  },

  /** Paid revenue grouped per day for the dashboard chart. */
  async revenueSeries(days = 7): Promise<Array<{ day: string; total: number }>> {
    const since = new Date();
    since.setDate(since.getDate() - (days - 1));
    since.setHours(0, 0, 0, 0);
    const sinceIso = since.toISOString().slice(0, 19).replace("T", " ");

    const rows = await db
      .select({
        day: sql<string>`date_format(${orders.createdAt}, '%Y-%m-%d')`,
        total: sql<string>`coalesce(sum(case when ${orders.paymentStatus} = 'paid' then ${orders.total} else 0 end), 0)`,
      })
      .from(orders)
      .where(gte(orders.createdAt, sinceIso))
      .groupBy(sql`date_format(${orders.createdAt}, '%Y-%m-%d')`)
      .orderBy(sql`date_format(${orders.createdAt}, '%Y-%m-%d')`);

    const map = new Map(rows.map((r) => [r.day, Number(r.total)]));
    const series: Array<{ day: string; total: number }> = [];
    for (let i = 0; i < days; i += 1) {
      const d = new Date(since);
      d.setDate(since.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      series.push({ day: key, total: map.get(key) ?? 0 });
    }
    return series;
  },
};
