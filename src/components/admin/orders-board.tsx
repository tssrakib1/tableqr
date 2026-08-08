"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Truck,
  Undo2,
  Utensils,
  XCircle,
} from "lucide-react";
import type { OrderItem } from "@/db/schema";
import {
  createDeliveryJobAction,
  markOrderPaidAction,
  rejectOrderPaymentAction,
  updateOrderStatusAction,
  verifyOrderPaymentAction,
  type FormState,
} from "@/app/admin/actions";
import { money } from "@/lib/format";

export type DeliveryJobSummary = {
  id: number;
  status: string;
  provider: string;
  riderName: string | null;
  riderPhone: string | null;
  vehicleType: string | null;
  trackingUrl: string | null;
  failureReason: string | null;
};

export type BoardOrder = {
  id: number;
  orderNumber: number;
  type: string;
  tableNumber: string | null;
  customerName: string;
  customerPhone: string;
  address: string | null;
  note: string | null;
  subtotal: string;
  deliveryCharge: string;
  total: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string | null;
  createdAt: string;
  completedAt: string | null;
  items: OrderItem[];
  deliveryJob: DeliveryJobSummary | null;
};

export type Tab = "active" | "completed" | "cancelled" | "all";

const TABS: Array<{ key: Tab; label: string }> = [
  { key: "active", label: "Active orders" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "all", label: "All" },
];

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  new: { label: "New", className: "bg-sky-50 text-sky-600 ring-1 ring-sky-100" },
  preparing: { label: "Preparing", className: "bg-amber-50 text-amber-600 ring-1 ring-amber-100" },
  completed: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100",
  },
  cancelled: { label: "Cancelled", className: "bg-rose-50 text-rose-500 ring-1 ring-rose-100" },
};

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 1) return "just now";
  if (diff < 60) return `${diff} min ago`;
  const hours = Math.floor(diff / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function clock(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
}

function OrderTimestamp({ iso }: { iso: string }) {
  return <span>{clock(iso)}</span>;
}

export default function OrdersBoard({
  orders,
  tab,
  counts,
  symbol,
}: {
  orders: BoardOrder[];
  tab: Tab;
  counts: Record<Tab, number>;
  symbol: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [auto, setAuto] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Live queue: pull new paid orders in automatically.
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => router.refresh(), 15000);
    return () => clearInterval(id);
  }, [auto, router]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (order) =>
        String(order.orderNumber).includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.includes(q) ||
        (order.tableNumber ?? "").toLowerCase().includes(q),
    );
  }, [orders, query]);

  function manualRefresh() {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 700);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Order management</h1>
          <p className="text-sm text-slate-500">
            Paid orders land here instantly. Mark them complete when served or delivered.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAuto((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
              auto
                ? "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${auto ? "animate-pulse bg-emerald-500" : "bg-slate-400"}`}
            />
            {auto ? "Live" : "Paused"}
          </button>
          <button
            onClick={manualRefresh}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto">
          {TABS.map((item) => {
            const active = tab === item.key;
            return (
              <Link
                key={item.key}
                href={`/admin/orders?tab=${item.key}`}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  active
                    ? "bg-slate-900 text-white shadow"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? "bg-white/20" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {counts[item.key]}
                </span>
              </Link>
            );
          })}
        </div>
        <div className="relative min-w-[200px]">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order #, name, phone, table…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-900"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl bg-white py-20 text-center shadow-sm ring-1 ring-slate-900/5">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
            <ChefHat size={24} />
          </div>
          <p className="text-sm font-semibold text-slate-700">
            {tab === "active" ? "No active orders right now" : "Nothing here yet"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {tab === "active"
              ? "New paid orders from your QR codes will appear here automatically."
              : "Completed and cancelled orders are archived in these tabs."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {visible.map((order) => (
            <OrderCard key={order.id} order={order} symbol={symbol} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderCard({ order, symbol }: { order: BoardOrder; symbol: string }) {
  const status = STATUS_STYLES[order.status] ?? STATUS_STYLES.new;
  const isDineIn = order.type === "dine_in";
  const done = order.status === "completed" || order.status === "cancelled";

  return (
    <article
      className={`animate-fade-up overflow-hidden rounded-2xl bg-white shadow-sm ring-1 transition ${
        order.status === "new"
          ? "ring-sky-200"
          : order.status === "preparing"
            ? "ring-amber-200"
            : "ring-slate-900/5"
      }`}
    >
      <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow ${
              isDineIn ? "bg-slate-900" : "bg-emerald-500"
            }`}
          >
            {isDineIn ? <Utensils size={18} /> : <Truck size={18} />}
          </div>
          <div>
            <h2 className="text-base font-black leading-tight text-slate-900">
              #{order.orderNumber}
            </h2>
            <p className="text-[11px] text-slate-400">
              {isDineIn ? `Dine in${order.tableNumber ? ` · Table ${order.tableNumber}` : ""}` : "Delivery"}
              {" · "}
              <OrderTimestamp iso={order.createdAt} />
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${status.className}`}
        >
          {status.label}
        </span>
      </header>

      <div className="space-y-3 px-5 py-4">
        {(order.customerName || order.customerPhone || order.address) && (
          <div className="space-y-1 text-xs text-slate-600">
            {order.customerName && (
              <p className="font-semibold text-slate-800">{order.customerName}</p>
            )}
            {order.customerPhone && (
              <a
                href={`tel:${order.customerPhone}`}
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900"
              >
                <Phone size={12} /> {order.customerPhone}
              </a>
            )}
            {order.address && (
              <p className="flex items-start gap-1.5 text-slate-500">
                <MapPin size={12} className="mt-0.5 shrink-0" /> {order.address}
              </p>
            )}
          </div>
        )}

        <ul className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span className="min-w-0 text-slate-700">
                <span className="mr-1.5 inline-block rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">
                  ×{item.quantity}
                </span>
                {item.name}
                {item.note && (
                  <span className="mt-0.5 block text-[11px] font-medium text-amber-600">
                    ↳ {item.note}
                  </span>
                )}
              </span>
              <span className="shrink-0 font-semibold text-slate-800">
                {money(item.lineTotal, symbol)}
              </span>
            </li>
          ))}
        </ul>

        {order.note && (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-700">
            📝 {order.note}
          </p>
        )}

        <div className="flex items-end justify-between border-t border-dashed border-slate-200 pt-3">
          <div className="space-y-1 text-[11px] text-slate-400">
            {Number(order.deliveryCharge) > 0 && (
              <span>
                Items {money(order.subtotal, symbol)} + delivery {money(order.deliveryCharge, symbol)}
              </span>
            )}
            <div className="flex flex-wrap gap-1.5">
              <span className="inline-flex rounded-full bg-slate-100 px-2 py-1 font-semibold text-slate-600">
                {order.paymentMethod === "cash"
                  ? "Cash"
                  : order.paymentMethod === "bkash"
                    ? "bKash"
                    : order.paymentMethod === "nagad"
                      ? "Nagad"
                      : order.paymentMethod === "rocket"
                        ? "Rocket"
                        : "Manual"}
              </span>
              <span className="inline-flex rounded-full bg-slate-100 px-2 py-1 font-semibold text-slate-600">
                {order.paymentStatus === "paid"
                  ? "Paid"
                  : order.paymentStatus === "pending_verification"
                    ? "Pending verification"
                    : order.paymentStatus === "rejected"
                      ? "Rejected"
                      : order.paymentStatus === "failed"
                        ? "Failed"
                        : "Unpaid"}
              </span>
            </div>
          </div>
          <span className="text-lg font-black text-slate-900">{money(order.total, symbol)}</span>
        </div>

        {order.completedAt && (
          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600">
            <Clock size={11} /> Completed at {clock(order.completedAt)}
          </p>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          {order.paymentStatus !== "paid" && order.paymentStatus !== "rejected" && (
            <>
              {order.paymentMethod === "cash" ? (
                <MarkPaidForm id={order.id} />
              ) : (
                <>
                  <VerifyPaymentForm id={order.id} />
                  <RejectPaymentForm id={order.id} />
                </>
              )}
            </>
          )}
          {!done && order.status === "new" && (
            <StatusButton
              id={order.id}
              status="preparing"
              className="bg-amber-500 text-white hover:bg-amber-600"
            >
              <ChefHat size={14} /> Start preparing
            </StatusButton>
          )}
          {!done && (
            <StatusButton
              id={order.id}
              status="completed"
              className="flex-1 bg-emerald-500 text-white hover:bg-emerald-600"
            >
              <CheckCircle2 size={14} /> Mark as complete
            </StatusButton>
          )}
          {!done && (
            <StatusButton
              id={order.id}
              status="cancelled"
              className="bg-rose-50 text-rose-600 hover:bg-rose-100"
            >
              <XCircle size={14} /> Cancel
            </StatusButton>
          )}
                  {order.type === "delivery" && order.paymentStatus === "paid" && !done && !order.deliveryJob && (
            <CreateDeliveryJobForm id={order.id} />
          )}
          {order.deliveryJob && <DeliveryJobSummaryCard job={order.deliveryJob} symbol={symbol} />}
          {done && (
            <StatusButton
              id={order.id}
              status="new"
              className="bg-slate-100 text-slate-600 hover:bg-slate-200"
            >
              <Undo2 size={14} /> Reopen order
            </StatusButton>
          )}
        </div>
      </div>
    </article>
  );
}

function MarkPaidForm({ id }: { id: number }) {
  const [state, formAction, pending] = useActionState(
    async (_prev: FormState, formData: FormData) => markOrderPaidAction(formData),
    {},
  );

  return (
    <div className="flex-1">
      <form action={formAction} className="w-full">
        <input type="hidden" name="id" value={id} />
        <button
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98] hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <CheckCircle2 size={14} /> {pending ? "Updating…" : "Mark as paid"}
        </button>
      </form>
      {state?.message && <p className="mt-2 text-[11px] font-medium text-emerald-600">{state.message}</p>}
      {state?.error && <p className="mt-2 text-[11px] font-medium text-rose-600">{state.error}</p>}
    </div>
  );
}

function VerifyPaymentForm({ id }: { id: number }) {
  const [state, formAction, pending] = useActionState(
    async (_prev: FormState, formData: FormData) => verifyOrderPaymentAction(formData),
    {},
  );

  return (
    <div className="flex-1">
      <form action={formAction} className="w-full">
        <input type="hidden" name="id" value={id} />
        <button
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98] hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <CheckCircle2 size={14} /> {pending ? "Updating…" : "Verify payment"}
        </button>
      </form>
      {state?.message && <p className="mt-2 text-[11px] font-medium text-emerald-600">{state.message}</p>}
      {state?.error && <p className="mt-2 text-[11px] font-medium text-rose-600">{state.error}</p>}
    </div>
  );
}

function RejectPaymentForm({ id }: { id: number }) {
  const [state, formAction, pending] = useActionState(
    async (_prev: FormState, formData: FormData) => rejectOrderPaymentAction(formData),
    {},
  );

  return (
    <div className="flex-1">
      <form action={formAction} className="w-full">
        <input type="hidden" name="id" value={id} />
        <button
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-600 transition active:scale-[0.98] hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <XCircle size={14} /> {pending ? "Updating…" : "Reject payment"}
        </button>
      </form>
      {state?.message && <p className="mt-2 text-[11px] font-medium text-emerald-600">{state.message}</p>}
      {state?.error && <p className="mt-2 text-[11px] font-medium text-rose-600">{state.error}</p>}
    </div>
  );
}

function StatusButton({
  id,
  status,
  children,
  className,
}: {
  id: number;
  status: string;
  children: React.ReactNode;
  className: string;
}) {
  return (
    <form action={updateOrderStatusAction} className={className.includes("flex-1") ? "flex-1" : ""}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button
        className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition active:scale-[0.98] ${className}`}
      >
        {children}
      </button>
    </form>
  );
}

function CreateDeliveryJobForm({ id }: { id: number }) {
  const [state, formAction, pending] = useActionState(
    async (_prev: FormState, formData: FormData) => createDeliveryJobAction(formData),
    {},
  );

  return (
    <div className="flex-1">
      <form action={formAction} className="w-full">
        <input type="hidden" name="id" value={id} />
        <button
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98] hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <Truck size={14} /> {pending ? "Requesting…" : "Request delivery rider"}
        </button>
      </form>
      {state?.message && <p className="mt-2 text-[11px] font-medium text-emerald-600">{state.message}</p>}
      {state?.error && <p className="mt-2 text-[11px] font-medium text-rose-600">{state.error}</p>}
    </div>
  );
}

function DeliveryJobSummaryCard({ job, symbol }: { job: DeliveryJobSummary; symbol: string }) {
  const statusLabel = job.status.replace(/_/g, " ");
  return (
    <div className="mt-3 rounded-3xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="font-semibold text-slate-800">Delivery job</span>
        <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] uppercase tracking-[0.18em] text-slate-500">
          {statusLabel}
        </span>
      </div>
      <div className="space-y-2">
        <p>
          <span className="font-semibold text-slate-700">Provider: </span>
          {job.provider === "pandago" ? "Pandago" : "Manual"}
        </p>
        <p>
          <span className="font-semibold text-slate-700">Rider: </span>
          {job.riderName ?? "Not assigned"}
        </p>
        {job.riderPhone && (
          <p>
            <span className="font-semibold text-slate-700">Phone: </span>
            {job.riderPhone}
          </p>
        )}
        {job.vehicleType && (
          <p>
            <span className="font-semibold text-slate-700">Vehicle: </span>
            {job.vehicleType}
          </p>
        )}
        {job.trackingUrl && (
          <p>
            <span className="font-semibold text-slate-700">Tracking: </span>
            <a href={job.trackingUrl} target="_blank" rel="noreferrer" className="text-sky-600 underline">
              View link
            </a>
          </p>
        )}
        {job.failureReason && (
          <p className="text-rose-600">
            <span className="font-semibold text-slate-700">Failure: </span>
            {job.failureReason}
          </p>
        )}
      </div>
    </div>
  );
}
