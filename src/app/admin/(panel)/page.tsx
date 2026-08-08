import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  CircleDollarSign,
  QrCode,
  Receipt,
  ShoppingBag,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { orderRepository } from "@/lib/repositories/order.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { formatDateTime, money } from "@/lib/format";
import StatusBadge from "@/components/admin/status-badge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [settings, stats, recent, series] = await Promise.all([
    settingsRepository.get(),
    orderRepository.stats(),
    orderRepository.recent(8),
    orderRepository.revenueSeries(7),
  ]);

  const symbol = settings.currencySymbol;
  const max = Math.max(...series.map((s) => s.total), 1);

  const cards = [
    {
      label: "Today's orders",
      value: String(stats.todayOrders),
      icon: ShoppingBag,
      tone: "from-sky-500 to-blue-600",
    },
    {
      label: "Today's sales",
      value: money(stats.todaySales, symbol),
      icon: Banknote,
      tone: "from-emerald-500 to-teal-600",
    },
    {
      label: "Total orders",
      value: String(stats.totalOrders),
      icon: Receipt,
      tone: "from-violet-500 to-purple-600",
    },
    {
      label: "Total revenue",
      value: money(stats.totalRevenue, symbol),
      icon: CircleDollarSign,
      tone: "from-rose-500 to-orange-500",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-up flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">
            Live performance for {settings.restaurantName} · {settings.businessHours}
          </p>
        </div>
        <Link
          href="/admin/qr"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800"
        >
          <QrCode size={16} /> Get QR codes
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => (
          <div
            key={card.label}
            className="card-hover animate-fade-up rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <div
              className={`mb-3 grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${card.tone} text-white shadow-md`}
            >
              <card.icon size={18} />
            </div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {card.label}
            </p>
            <p className="mt-1 text-2xl font-black tracking-tight text-slate-900">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="animate-fade-up rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 lg:col-span-2">
          <h2 className="text-sm font-bold text-slate-900">Revenue · last 7 days</h2>
          <div className="mt-6 flex h-44 items-end gap-3">
            {series.map((point) => (
              <div key={point.day} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-slate-900 to-slate-600 transition-all duration-500"
                    style={{ height: `${Math.max((point.total / max) * 100, 4)}%` }}
                    title={money(point.total, symbol)}
                  />
                </div>
                <span className="text-[10px] font-medium text-slate-400">
                  {new Date(point.day).toLocaleDateString("en-US", { weekday: "short" })}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="animate-fade-up space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <h2 className="text-sm font-bold text-slate-900">Order mix</h2>
          <MixRow
            icon={<UtensilsCrossed size={15} />}
            label="Dine in"
            count={stats.dineIn}
            total={stats.totalOrders}
            color="bg-slate-900"
          />
          <MixRow
            icon={<Truck size={15} />}
            label="Delivery"
            count={stats.delivery}
            total={stats.totalOrders}
            color="bg-emerald-500"
          />
          <Link
            href="/admin/orders"
            className="flex items-center justify-between rounded-xl bg-slate-900 p-4 text-white transition hover:bg-slate-800"
          >
            <span>
              <span className="block text-[11px] uppercase tracking-wide text-slate-400">
                Awaiting completion
              </span>
              <span className="text-lg font-black">{stats.activeOrders} active orders</span>
            </span>
            <ArrowUpRight size={18} />
          </Link>
          <p className="text-center text-[11px] text-slate-400">
            {stats.completedOrders} orders completed all-time
          </p>
        </div>
      </div>

      <div className="animate-fade-up overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Recent orders</h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            View all <ArrowUpRight size={13} />
          </Link>
        </header>
        {recent.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-slate-400">
            No orders yet — share your QR codes to start receiving orders.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">Order</th>
                  <th className="px-5 py-2.5 font-semibold">Type</th>
                  <th className="px-5 py-2.5 font-semibold">Customer</th>
                  <th className="px-5 py-2.5 font-semibold">Total</th>
                  <th className="px-5 py-2.5 font-semibold">Payment</th>
                  <th className="px-5 py-2.5 font-semibold">Status</th>
                  <th className="px-5 py-2.5 font-semibold">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-bold">#{order.orderNumber}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {order.type === "dine_in"
                        ? `Dine in${order.tableNumber ? ` · T${order.tableNumber}` : ""}`
                        : "Delivery"}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{order.customerName || "Guest"}</td>
                    <td className="px-5 py-3 font-semibold">{money(order.total, symbol)}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-400">
                      {formatDateTime(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function MixRow({
  icon,
  label,
  count,
  total,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-2 font-medium text-slate-600">
          {icon} {label}
        </span>
        <span className="font-bold text-slate-900">
          {count} · {pct}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

