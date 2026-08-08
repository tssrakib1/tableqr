import Link from "next/link";
import { deliveryRepository, type DeliveryJobWithOrder } from "@/lib/repositories/delivery.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { formatDateTime, money } from "@/lib/format";
import { assignManualRiderAction, retryDeliveryRequestAction, updateDeliveryStatusAction } from "@/app/admin/actions";import { getDeliveryProviderLabel } from "@/lib/delivery/providers/factory";import StatusBadge from "@/components/admin/status-badge";
import AssignManualRiderForm from "@/components/admin/assign-manual-rider-form";
import DeliveryStatusButtons from "@/components/admin/delivery-status-buttons";

export const dynamic = "force-dynamic";

export default async function DeliveryDetailPage({ params }: { params: any }) {
  const resolvedParams = await params;
  const jobId = Number(resolvedParams?.id ?? params?.id);
  const [job, settings] = await Promise.all([
    deliveryRepository.findWithOrder(jobId),
    settingsRepository.get(),
  ]);

  if (!job) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-900/5">
        <h1 className="text-2xl font-black tracking-tight">Delivery job not found</h1>
        <p className="mt-2 text-sm text-slate-500">The job may have been removed or the ID is invalid.</p>
        <Link href="/admin/delivery" className="mt-5 inline-flex rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
          Back to delivery
        </Link>
      </div>
    );
  }

  const steps = [
    { key: "requested", label: "Requested" },
    { key: "rider_assigned", label: "Rider assigned" },
    { key: "picked_up", label: "Picked up" },
    { key: "on_the_way", label: "On the way" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
  ];

  const activeIndex = steps.findIndex((step) => step.key === job.status);

  const statusLabel = job.status === "requesting" ? "Retrying request" : job.status.replace(/_/g, " ");

  async function handleAssignManualRider(formData: FormData) {
    await assignManualRiderAction(formData);
  }

  async function handleUpdateDeliveryStatus(formData: FormData) {
    await updateDeliveryStatusAction(formData);
  }

  async function handleRetryDeliveryRequest(formData: FormData) {
    await retryDeliveryRequestAction(formData);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Delivery job #{job.id}</h1>
          <p className="text-sm text-slate-500">Order #{job.orderNumber} · {getDeliveryProviderLabel(job.provider)}</p>
        </div>
        <Link
          href="/admin/delivery"
          className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
        >
          Back to delivery
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-900/5 xl:col-span-2">
          <h2 className="text-sm font-bold text-slate-900">Delivery overview</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <DetailRow label="Status" value={<StatusBadge status={job.status} />} />
            <DetailRow label="Provider" value={getDeliveryProviderLabel(job.provider)} />
            <DetailRow label="Order total" value={money(job.orderTotal ?? 0, settings.currencySymbol)} />
            <DetailRow label="Placed" value={formatDateTime(job.createdAt)} />
            <DetailRow label="Updated" value={job.updatedAt ? formatDateTime(job.updatedAt) : "—"} />
            <DetailRow label="Rider" value={job.riderName ?? "Not assigned"} />
            <DetailRow label="Phone" value={job.riderPhone ?? "—"} />
            <DetailRow label="Tracking URL" value={job.trackingUrl ? <a href={job.trackingUrl} target="_blank" rel="noreferrer" className="text-sky-600 underline">Open link</a> : "None"} />
          </div>
          {job.notes ? (
            <div className="mt-6 rounded-3xl bg-slate-50 p-4 text-sm text-slate-600">
              <h3 className="text-sm font-semibold text-slate-900">Notes</h3>
              <p className="mt-2 whitespace-pre-line">{job.notes}</p>
            </div>
          ) : null}

          <div className="mt-8">
            <h3 className="text-sm font-bold text-slate-900">Delivery timeline</h3>
            <div className="mt-4 space-y-4">
              {steps.map((step, index) => {
                const completed = index <= activeIndex && job.status !== "cancelled";
                const active = index === activeIndex;
                return (
                  <div key={step.key} className="flex items-center gap-3">
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border text-sm font-semibold ${
                        active
                          ? "bg-slate-900 text-white"
                          : completed
                            ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                            : "bg-slate-100 text-slate-400 border-slate-200"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <p className={`text-sm font-semibold ${active ? "text-slate-900" : "text-slate-600"}`}>
                        {step.label}
                      </p>
                      <p className="text-xs text-slate-400">
                        {active
                          ? "Current step"
                          : completed
                            ? "Completed"
                            : "Pending"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-900/5">
          <h2 className="text-sm font-bold text-slate-900">Delivery actions</h2>
          <div className="mt-5 space-y-5 text-sm text-slate-700">
            {job.status === "requested" && job.provider === "manual" && (
              <AssignManualRiderForm jobId={job.id} />
            )}

            {/* status update buttons rendered in client component */}

            <DeliveryStatusButtons jobId={job.id} status={job.status} provider={job.provider} />
          </div>
        </section>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid gap-1 text-sm">
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
        {label}
      </span>
      <span className="text-sm text-slate-700">{value}</span>
    </div>
  );
}
