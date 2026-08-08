"use client";

import { useActionState } from "react";
import { Lock, Store } from "lucide-react";
import { loginAction, type FormState } from "@/app/admin/actions";
import { Alert, SubmitButton } from "@/components/admin/ui";

const initial: FormState = {};

export default function AdminLoginPageClient() {
  const [state, formAction] = useActionState(loginAction, initial);

  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-5">
      <div className="animate-pop w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-rose-500 to-orange-400 text-white shadow-xl">
            <Store size={24} />
          </div>
          <h1 className="text-xl font-bold text-white">Restaurant Admin</h1>
          <p className="mt-1 text-xs text-slate-400">
            QR Menu &amp; Order Management control panel
          </p>
        </div>

        <form
          action={formAction}
          className="rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-white/10"
        >
          <Alert state={state} />
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Owner password
            </span>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                name="password"
                type="password"
                required
                autoFocus
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          </label>
          <div className="mt-4">
            <SubmitButton className="w-full">Sign in</SubmitButton>
          </div>
          <p className="mt-4 text-center text-[11px] text-slate-400">
            Default password: <span className="font-semibold text-slate-600">admin123</span>
          </p>
        </form>
      </div>
    </main>
  );
}
