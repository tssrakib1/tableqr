"use client";

import { useActionState } from "react";
import {
  updateDeliveryStatusAction,
  retryDeliveryRequestAction,
  refreshDeliveryProviderStatusAction,
  cancelDeliveryProviderAction,
} from "@/app/admin/actions";

export default function DeliveryStatusButtons({ jobId, status, provider }: { jobId: number; status: string; provider: string }) {
  const [updateState, updateAction, updating] = useActionState(async (_prev: any, formData: FormData) => updateDeliveryStatusAction(formData), {});
  const [retryState, retryAction, retrying] = useActionState(async (_prev: any, formData: FormData) => retryDeliveryRequestAction(formData), {});
  const [refreshState, refreshAction, refreshing] = useActionState(async (_prev: any, formData: FormData) => refreshDeliveryProviderStatusAction(formData), {});
  const [cancelState, cancelAction, cancelling] = useActionState(async (_prev: any, formData: FormData) => cancelDeliveryProviderAction(formData), {});

  return (
    <div className="space-y-3">
      {status === "rider_assigned" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <form action={updateAction}>
            <input type="hidden" name="jobId" value={jobId} />
            <input type="hidden" name="status" value="picked_up" />
            <button disabled={updating} className="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-600">{updating? 'Updating…':'Mark picked up'}</button>
          </form>
          <form action={updateAction}>
            <input type="hidden" name="jobId" value={jobId} />
            <input type="hidden" name="status" value="cancelled" />
            <button disabled={updating} className="inline-flex w-full items-center justify-center rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-100">Cancel delivery</button>
          </form>
        </div>
      )}

      {status === "picked_up" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <form action={updateAction}>
            <input type="hidden" name="jobId" value={jobId} />
            <input type="hidden" name="status" value="on_the_way" />
            <button disabled={updating} className="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-600">Mark on the way</button>
          </form>
          <form action={updateAction}>
            <input type="hidden" name="jobId" value={jobId} />
            <input type="hidden" name="status" value="cancelled" />
            <button disabled={updating} className="inline-flex w-full items-center justify-center rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-100">Cancel delivery</button>
          </form>
        </div>
      )}

      {status === "on_the_way" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <form action={updateAction}>
            <input type="hidden" name="jobId" value={jobId} />
            <input type="hidden" name="status" value="delivered" />
            <button disabled={updating} className="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-600">Mark delivered</button>
          </form>
          <form action={updateAction}>
            <input type="hidden" name="jobId" value={jobId} />
            <input type="hidden" name="status" value="cancelled" />
            <button disabled={updating} className="inline-flex w-full items-center justify-center rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-100">Cancel delivery</button>
          </form>
        </div>
      )}

      {provider !== "manual" && ["requested", "rider_assigned", "picked_up", "on_the_way"].includes(status) && (
        <div className="space-y-3">
          <form action={refreshAction}>
            <input type="hidden" name="jobId" value={jobId} />
            <button
              disabled={refreshing}
              className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {refreshing ? "Refreshing…" : "Refresh provider status"}
            </button>
          </form>
          <form action={cancelAction}>
            <input type="hidden" name="jobId" value={jobId} />
            <button
              disabled={cancelling}
              className="inline-flex w-full items-center justify-center rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-100"
            >
              {cancelling ? "Cancelling…" : "Cancel provider delivery"}
            </button>
          </form>
        </div>
      )}
      {status === "failed" && (
        <form action={retryAction} className="space-y-3">
          <input type="hidden" name="jobId" value={jobId} />
          <button disabled={retrying} className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800">{retrying? 'Retrying…':'Retry failed request'}</button>
        </form>
      )}
    </div>
  );
}
