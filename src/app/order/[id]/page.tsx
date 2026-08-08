import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChefHat, Clock3, Receipt, XCircle } from "lucide-react";
import { deliveryRepository } from "@/lib/repositories/delivery.repository";
import { orderRepository } from "@/lib/repositories/order.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { money } from "@/lib/format";
import OrderStatusPoller from "@/components/order/status-poller";

export const dynamic = "force-dynamic";

const TRACK = [
  { key: "new", label: "Order received", icon: Receipt },
  { key: "preparing", label: "Being prepared", icon: ChefHat },
  { key: "completed", label: "Completed", icon: CheckCircle2 },
];

export default async function OrderStatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string; cancelled?: string; message?: string }>;
}) {
  const { id } = await params;
  const { token, cancelled, message } = await searchParams;

  const order = await orderRepository.find(Number(id));
  if (!order || order.publicToken !== token) notFound();

  const deliveryJob = order.type === "delivery" ? await deliveryRepository.findByOrder(order.id) : null;
  const settings = await settingsRepository.get();
  const symbol = settings.currencySymbol;
  const paid = order.paymentStatus === "paid";
  const pendingVerification = order.paymentStatus === "pending_verification";
  const rejected = order.paymentStatus === "rejected";
  const failed = order.paymentStatus === "failed" || cancelled === "1";
  const cancelledOrder = order.status === "cancelled";
  const activeStep = TRACK.findIndex((step) => step.key === order.status);
  const paymentMethodLabel =
    order.paymentMethod === "cash"
      ? "Cash Payment"
      : order.paymentMethod === "bkash"
        ? "bKash"
        : order.paymentMethod === "nagad"
          ? "Nagad"
          : order.paymentMethod === "rocket"
            ? "Rocket"
            : "Manual Payment";
  const paymentStatusLabel = paid
    ? "Payment verified"
    : rejected
      ? "Payment rejected"
      : pendingVerification
        ? "Awaiting admin verification"
        : order.paymentMethod === "cash"
          ? "Payment pending"
          : "Payment pending";
  const paymentTimeline = [
    { title: "Order created", detail: `Order #${order.orderNumber} has been received.` },
    {
      title: order.paymentMethod === "cash" ? "Cash payment requested" : "Mobile transfer requested",
      detail:
        order.paymentMethod === "cash"
          ? "Please pay the restaurant directly at pickup or delivery."
          : `Send the transfer to the configured ${paymentMethodLabel} account and keep the transaction details ready.`,
    },
    {
      title: paid ? "Payment confirmed" : rejected ? "Payment rejected" : "Awaiting confirmation",
      detail: paid
        ? `Verified ${order.paidAt ? new Date(order.paidAt).toLocaleString("en-US") : "recently"}`
        : rejected
          ? "The payment details were reviewed and marked as not accepted."
          : "Waiting for the admin to verify your payment transfer.",
    },
  ];

  return (
    <main
      className="min-h-screen bg-slate-50 px-5 py-10"
      style={{ ["--brand" as string]: settings.themeColor }}
    >
      {paid && !cancelledOrder && order.status !== "completed" && <OrderStatusPoller />}

      <div className="mx-auto w-full max-w-md space-y-4">
        <div className="animate-pop overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-900/5">
          <div
            className={`px-6 py-8 text-center text-white ${
              cancelledOrder
                ? "bg-rose-500"
                : order.status === "completed"
                  ? "bg-emerald-600"
                  : paid
                    ? "bg-emerald-500"
                    : failed
                      ? "bg-rose-500"
                      : "bg-amber-500"
            }`}
          >
            <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-white/20">
              {cancelledOrder || failed ? (
                <XCircle size={34} />
              ) : paid ? (
                <CheckCircle2 size={34} />
              ) : (
                <Clock3 size={34} />
              )}
            </div>
            <h1 className="text-xl font-bold">
              {cancelledOrder
                ? "Order cancelled"
                : order.status === "completed"
                  ? "Order completed"
                  : paid
                    ? "Payment successful!"
                    : failed
                      ? "Payment not completed"
                      : "Awaiting payment"}
            </h1>
            <p className="mt-1 text-sm text-white/85">
              {paid
                ? `Order #${order.orderNumber} was sent to ${settings.restaurantName}`
                : `Order #${order.orderNumber} is saved but unpaid`}
            </p>
            {message && (
              <p className="mt-2 text-sm font-semibold text-white/95">{decodeURIComponent(message)}</p>
            )}
          </div>

          <div className="space-y-4 p-6">
            {paid && !cancelledOrder && (
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  Order status
                </p>
                <ol className="space-y-3">
                  {TRACK.map((step, index) => {
                    const reached = activeStep >= index;
                    const current = activeStep === index;
                    return (
                      <li key={step.key} className="flex items-center gap-3">
                        <span
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${
                            reached
                              ? "bg-emerald-500 text-white"
                              : "bg-white text-slate-300 ring-1 ring-slate-200"
                          } ${current && step.key !== "completed" ? "animate-pulse" : ""}`}
                        >
                          <step.icon size={15} />
                        </span>
                        <span
                          className={`text-sm ${
                            reached ? "font-semibold text-slate-800" : "text-slate-400"
                          }`}
                        >
                          {step.label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                {order.status !== "completed" && (
                  <p className="mt-3 text-[11px] text-slate-400">
                    This page updates automatically — keep it open to follow your order.
                  </p>
                )}
              </div>
            )}

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                Payment details
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Method</span>
                  <span className="font-semibold text-slate-800">{paymentMethodLabel}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className="font-semibold text-slate-800">{paymentStatusLabel}</span>
                </div>
                {order.paidAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Paid at</span>
                    <span className="font-semibold text-slate-800">
                      {new Date(order.paidAt).toLocaleString("en-US")}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                Payment timeline
              </p>
              <div className="space-y-2 text-sm">
                {paymentTimeline.map((step) => (
                  <div key={step.title} className="rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200">
                    <p className="font-semibold text-slate-800">{step.title}</p>
                    <p className="text-xs text-slate-500">{step.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <Info label="Order type" value={order.type === "dine_in" ? "Dine In" : "Delivery"} />
              {order.type === "dine_in" && order.tableNumber && (
                <Info label="Table" value={order.tableNumber} />
              )}
              {order.customerName && <Info label="Customer" value={order.customerName} />}
              {order.customerPhone && <Info label="Phone" value={order.customerPhone} />}
              {order.type === "delivery" && order.address && (
                <div className="col-span-2">
                  <Info label="Delivery address" value={order.address} />
                </div>
              )}
            </dl>

            <div className="rounded-2xl bg-slate-50 p-4">
              <ul className="space-y-2 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span className="min-w-0">
                      <span className="font-medium">{item.name}</span>{" "}
                      <span className="text-slate-400">× {item.quantity}</span>
                      {item.note && (
                        <span className="block text-[11px] text-slate-400">📝 {item.note}</span>
                      )}
                    </span>
                    <span className="shrink-0 font-semibold">{money(item.lineTotal, symbol)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 space-y-1 border-t border-dashed border-slate-200 pt-3 text-sm">
                <Row label="Subtotal" value={money(order.subtotal, symbol)} />
                {Number(order.deliveryCharge) > 0 && (
                  <Row label="Delivery" value={money(order.deliveryCharge, symbol)} />
                )}
                <Row label="Total" value={money(order.total, symbol)} bold />
              </div>
            </div>

            {order.note && (
              <p className="rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
                <strong>Note:</strong> {order.note}
              </p>
            )}

            {deliveryJob && (
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  Delivery tracking
                </p>
                <div className="space-y-3 text-sm text-slate-600">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-slate-800">Status</span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                      {deliveryJob.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  {deliveryJob.riderName && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-slate-800">Rider</span>
                      <span>{deliveryJob.riderName}</span>
                    </div>
                  )}
                  {deliveryJob.riderPhone && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-slate-800">Phone</span>
                      <span>{deliveryJob.riderPhone}</span>
                    </div>
                  )}
                  {deliveryJob.trackingUrl && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-slate-800">Tracking</span>
                      <a href={deliveryJob.trackingUrl} target="_blank" rel="noreferrer" className="text-sky-600 underline">
                        View live map
                      </a>
                    </div>
                  )}
                  {deliveryJob.failureReason && (
                    <div className="rounded-2xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
                      <p className="font-semibold">Delivery issue</p>
                      <p>{deliveryJob.failureReason}</p>
                    </div>
                  )}
                  {!deliveryJob.riderName && deliveryJob.status === "requested" && (
                    <p className="text-sm text-slate-500">Delivery request received. The restaurant administrator will assign a rider shortly.</p>
                  )}
                </div>
              </div>
            )}

            {!paid && (
              <Link
                href={order.type === "dine_in" ? "/menu/dine-in" : "/menu/delivery"}
                className="block rounded-2xl py-3.5 text-center text-sm font-bold text-white shadow-lg"
                style={{ background: settings.themeColor }}
              >
                Back to menu &amp; retry payment
              </Link>
            )}

            {paid && (
              <Link
                href={order.type === "dine_in" ? "/menu/dine-in" : "/menu/delivery"}
                className="block rounded-2xl bg-slate-100 py-3 text-center text-sm font-semibold text-slate-600"
              >
                Order something else
              </Link>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-400">
          {settings.restaurantName} · {settings.phone}
        </p>
      </div>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="font-semibold text-slate-800">{value}</dd>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "text-base font-bold" : "text-slate-500"}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
