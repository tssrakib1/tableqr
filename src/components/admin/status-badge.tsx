export default function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    paid: { label: "Paid", className: "bg-emerald-50 text-emerald-600" },
    unpaid: { label: "Unpaid", className: "bg-amber-50 text-amber-600" },
    pending: { label: "Pending", className: "bg-amber-50 text-amber-600" },
    failed: { label: "Failed", className: "bg-rose-50 text-rose-600" },
    refunded: { label: "Refunded", className: "bg-violet-50 text-violet-600" },
    new: { label: "New", className: "bg-sky-50 text-sky-600" },
    preparing: { label: "Preparing", className: "bg-amber-50 text-amber-600" },
    completed: { label: "Completed", className: "bg-emerald-50 text-emerald-600" },
    cancelled: { label: "Cancelled", className: "bg-rose-50 text-rose-500" },
    requested: { label: "Requested", className: "bg-sky-50 text-sky-600" },
    rider_assigned: { label: "Assigned", className: "bg-amber-50 text-amber-600" },
    picked_up: { label: "Picked up", className: "bg-amber-50 text-amber-600" },
    on_the_way: { label: "On the way", className: "bg-amber-50 text-amber-600" },
    requesting: { label: "Retrying", className: "bg-slate-100 text-slate-500" },
  };
  const entry = map[status] ?? { label: status, className: "bg-slate-100 text-slate-500" };
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${entry.className}`}
    >
      {entry.label}
    </span>
  );
}
