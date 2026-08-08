import { notFound, redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { orderRepository } from "@/lib/repositories/order.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { orderService } from "@/lib/services/order.service";
import { money } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PaymentSimulator({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token } = await searchParams;

  const order = await orderRepository.find(Number(id));
  if (!order || order.publicToken !== token) notFound();
  const settings = await settingsRepository.get();

  async function approve() {
    "use server";
    const current = await orderRepository.find(Number(id));
    if (!current || current.publicToken !== token) return;
    await orderService.markPaid(current.id, {
      transactionId: `SIM${Date.now().toString().slice(-9)}`,
      paymentMethod: "Sandbox Wallet",
      invoiceId: `sim-${current.id}`,
    });
    redirect(`/order/${current.id}?token=${current.publicToken}`);
  }

  async function decline() {
    "use server";
    const current = await orderRepository.find(Number(id));
    if (!current || current.publicToken !== token) return;
    await orderRepository.update(current.id, { paymentStatus: "failed" });
    redirect(`/order/${current.id}?token=${current.publicToken}&cancelled=1`);
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-5 py-10">
      <div className="animate-pop w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-slate-900 px-6 py-5 text-white">
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/50">Payment gateway</p>
          <h1 className="mt-1 flex items-center gap-2 text-lg font-bold">
            <ShieldCheck size={18} /> UddoktaPay Sandbox
          </h1>
          <p className="mt-1 text-xs text-white/60">
            Live keys are not configured yet — this simulator mirrors the real hosted checkout.
          </p>
        </div>
        <div className="space-y-4 p-6">
          <div className="rounded-2xl bg-slate-50 p-4 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Merchant</span>
              <span className="font-medium text-slate-800">{settings.restaurantName}</span>
            </div>
            <div className="mt-1 flex justify-between text-slate-500">
              <span>Order</span>
              <span className="font-medium text-slate-800">#{order.orderNumber}</span>
            </div>
            <div className="mt-3 flex items-end justify-between border-t border-dashed border-slate-200 pt-3">
              <span className="text-slate-500">Amount</span>
              <span className="text-2xl font-black text-slate-900">
                {money(order.total, settings.currencySymbol)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-semibold text-slate-500">
            {["bKash", "Nagad", "Rocket", "Card"].map((m) => (
              <div key={m} className="rounded-xl bg-slate-100 py-3">
                {m}
              </div>
            ))}
          </div>

          <form action={approve}>
            <button className="w-full rounded-2xl bg-emerald-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition active:scale-[0.99]">
              Pay {money(order.total, settings.currencySymbol)}
            </button>
          </form>
          <form action={decline}>
            <button className="w-full rounded-2xl bg-slate-100 py-3 text-sm font-semibold text-slate-600 transition active:scale-[0.99]">
              Cancel payment
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
