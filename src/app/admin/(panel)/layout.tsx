import type { ReactNode } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Suspense } from "react";
import Sidebar from "@/components/admin/sidebar";
import { requireAdmin } from "@/lib/auth";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { orderRepository } from "@/lib/repositories/order.repository";
import { redirect } from "next/navigation";
import { getInstallState } from "@/lib/install/config";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const state = getInstallState();

  if (!state.installed) {
    redirect("/install");
  }

  await requireAdmin();
  const [settings, counts] = await Promise.all([
    settingsRepository.get(),
    orderRepository.tabCounts(),
  ]);

  return (
    <div className="min-h-screen bg-slate-100">
      <Suspense fallback={null}>
        <Sidebar restaurantName={settings.restaurantName} activeOrders={counts.active} />
      </Suspense>
      <div className="lg:pl-64">
        <header className="hidden items-center justify-end gap-2 px-8 pt-6 lg:flex">
          <Link
            href="/menu/dine-in"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm ring-1 ring-slate-900/5 hover:text-slate-900"
          >
            <ExternalLink size={13} /> Dine-in menu
          </Link>
          <Link
            href="/menu/delivery"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm ring-1 ring-slate-900/5 hover:text-slate-900"
          >
            <ExternalLink size={13} /> Delivery menu
          </Link>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
