"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { type LucideIcon, Search, RefreshCw, Truck, User, MapPin, ArrowRight, AlertCircle } from "lucide-react";
import type { DeliveryJobWithOrder } from "@/lib/repositories/delivery.repository";
import { money } from "@/lib/format";
import { getDeliveryProviderLabel } from "@/lib/delivery/providers/factory";
import StatusBadge from "@/components/admin/status-badge";

const STATUS_LABELS: Record<string, { label: string; tone: string }> = {
  requested: { label: "Requested", tone: "bg-sky-50 text-sky-600" },
  rider_assigned: { label: "Assigned", tone: "bg-amber-50 text-amber-600" },
  picked_up: { label: "Picked up", tone: "bg-amber-50 text-amber-600" },
  on_the_way: { label: "On the way", tone: "bg-amber-50 text-amber-600" },
  delivered: { label: "Delivered", tone: "bg-emerald-50 text-emerald-600" },
  cancelled: { label: "Cancelled", tone: "bg-rose-50 text-rose-500" },
  failed: { label: "Failed", tone: "bg-rose-50 text-rose-500" },
  requesting: { label: "Retrying", tone: "bg-slate-100 text-slate-500" },
};

export default function DeliveryBoard({ jobs, symbol }: { jobs: DeliveryJobWithOrder[]; symbol: string }) {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (job) =>
        String(job.orderNumber).includes(q) ||
        job.customerName.toLowerCase().includes(q) ||
        job.customerPhone.includes(q) ||
        (job.address ?? "").toLowerCase().includes(q) ||
        job.provider.toLowerCase().includes(q),
    );
  }, [jobs, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Delivery management</h1>
          <p className="text-sm text-slate-500">
            Track delivery jobs created for orders and view rider / tracking details.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-200">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order #, customer, phone, address, provider"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-900"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-900/5">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
            <AlertCircle size={24} />
          </div>
          <p className="text-sm font-semibold text-slate-700">No delivery jobs found</p>
          <p className="mt-1 text-xs text-slate-400">Delivery jobs will appear here after orders are created and dispatched.</p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {visible.map((job) => (
            <JobCard key={job.id} job={job} symbol={symbol} />
          ))}
        </div>
      )}
    </div>
  );
}

function JobCard({ job, symbol }: { job: DeliveryJobWithOrder; symbol: string }) {
  const status = STATUS_LABELS[job.status] ?? { label: job.status, tone: "bg-slate-100 text-slate-500" };
  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Job #{job.id}</p>
          <h2 className="mt-2 text-lg font-black text-slate-900">Order #{job.orderNumber}</h2>
          <p className="mt-1 text-sm text-slate-500">{getDeliveryProviderLabel(job.provider)}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${status.tone}`}>
          {status.label}
        </span>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Stat label="Customer" value={`${job.customerName} · ${job.customerPhone}`} icon={User} />
        <Stat label="Address" value={job.address ?? "—"} icon={MapPin} />
        <Stat label="Order type" value={job.orderType === "delivery" ? "Delivery" : "Dine in"} icon={Truck} />
        <Stat label="Payment" value={job.paymentStatus} icon={ArrowRight} />
      </div>

      <div className="mt-4 space-y-3 rounded-3xl bg-slate-50 p-4 text-sm text-slate-600">
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold text-slate-800">Provider</span>
          <span>{getDeliveryProviderLabel(job.provider)}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold text-slate-800">Rider</span>
          <span>{job.riderName ?? "Not assigned"}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold text-slate-800">Tracking</span>
          <span>{job.trackingUrl ? <a className="text-sky-600 underline" href={job.trackingUrl} target="_blank" rel="noreferrer">View</a> : "None"}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold text-slate-800">Placed</span>
          <span>{new Date(job.createdAt).toLocaleString()}</span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link
          href={`/admin/delivery/${job.id}`}
          className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          View details
        </Link>
        <div className="ml-auto rounded-2xl bg-slate-100 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          {money(job.orderTotal ?? 0, symbol)}
        </div>
      </div>
    </article>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <div className="rounded-3xl bg-white p-4 ring-1 ring-slate-200">
      <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-400">
        <Icon size={14} />
        <span>{label}</span>
      </div>
      <p className="text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}
