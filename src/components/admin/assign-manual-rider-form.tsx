"use client";

import { useActionState } from "react";
import { assignManualRiderAction } from "@/app/admin/actions";

export default function AssignManualRiderForm({ jobId }: { jobId: number }) {
  const [state, formAction, pending] = useActionState(
    async (_prev: any, formData: FormData) => assignManualRiderAction(formData),
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="jobId" value={jobId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-2 text-xs font-semibold text-slate-500">
          <span>Rider name</span>
          <input name="riderName" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
        </label>
        <label className="space-y-2 text-xs font-semibold text-slate-500">
          <span>Rider phone</span>
          <input name="riderPhone" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-2 text-xs font-semibold text-slate-500">
          <span>Vehicle type</span>
          <input name="vehicleType" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
        </label>
        <label className="space-y-2 text-xs font-semibold text-slate-500">
          <span>Notes</span>
          <input name="notes" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900" />
        </label>
      </div>
      <button type="submit" disabled={pending} className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800">
        {pending ? "Assigning…" : "Assign manual rider"}
      </button>
      {state?.message && <p className="mt-2 text-[11px] font-medium text-emerald-600">{state.message}</p>}
      {state?.error && <p className="mt-2 text-[11px] font-medium text-rose-600">{state.error}</p>}
    </form>
  );
}
