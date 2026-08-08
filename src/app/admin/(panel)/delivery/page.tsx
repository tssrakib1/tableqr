import DeliveryBoard from "@/components/admin/delivery-board";
import { deliveryRepository, type DeliveryStatusSummary } from "@/lib/repositories/delivery.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";

export const dynamic = "force-dynamic";

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="mt-3 text-2xl font-black text-slate-900">{value}</p>
    </div>
  );
}

export default async function DeliveryPage() {
  const [jobs, summary, settings] = await Promise.all([
    deliveryRepository.listWithOrders(),
    deliveryRepository.statusSummary(),
    settingsRepository.get(),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Delivery</h1>
        <p className="text-sm text-slate-500">Track delivery jobs and rider assignments for customer orders.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Delivery jobs" value={summary.total} />
        <SummaryCard label="Requested" value={summary.requested} />
        <SummaryCard label="Assigned" value={summary.riderAssigned} />
        <SummaryCard label="On the way" value={summary.onTheWay} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Picked up" value={summary.pickedUp} />
        <SummaryCard label="Delivered" value={summary.delivered} />
        <SummaryCard label="Cancelled" value={summary.cancelled} />
        <SummaryCard label="Manual provider" value={summary.manual} />
        <SummaryCard label="Pandago provider" value={summary.pandago} />
      </div>
      <DeliveryBoard jobs={jobs} symbol={settings.currencySymbol} />
    </div>
  );
}
