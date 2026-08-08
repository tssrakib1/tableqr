import OrdersBoard, { type BoardOrder, type Tab } from "@/components/admin/orders-board";
import { deliveryRepository } from "@/lib/repositories/delivery.repository";
import { orderRepository } from "@/lib/repositories/order.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";

export const dynamic = "force-dynamic";

const TABS: Tab[] = ["active", "completed", "cancelled", "all"];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab: raw } = await searchParams;
  const tab: Tab = TABS.includes(raw as Tab) ? (raw as Tab) : "active";

  const [orders, counts, settings] = await Promise.all([
    orderRepository.board(tab),
    orderRepository.tabCounts(),
    settingsRepository.get(),
  ]);

  const orderIds = orders.map((order) => order.id);
  const deliveryJobs = await deliveryRepository.findLatestByOrderIds(orderIds);
  const deliveryMap = new Map<number, typeof deliveryJobs[number]>();
  deliveryJobs.forEach((job) => {
    if (!deliveryMap.has(job.orderId)) {
      deliveryMap.set(job.orderId, job);
    }
  });

  const serialized: BoardOrder[] = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    type: order.type,
    tableNumber: order.tableNumber,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    address: order.address,
    note: order.note,
    subtotal: order.subtotal,
    deliveryCharge: order.deliveryCharge,
    total: order.total,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    createdAt: order.createdAt ? new Date(order.createdAt).toISOString() : "",
    completedAt: order.completedAt ? new Date(order.completedAt).toISOString() : null,
    items: order.items,
    deliveryJob: deliveryMap.get(order.id) ?? null,
  }));

  return (
    <OrdersBoard
      orders={serialized}
      tab={tab}
      counts={counts}
      symbol={settings.currencySymbol}
    />
  );
}
