"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  Receipt,
  Settings,
  Store,
  Tags,
  Truck,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, tab: undefined },
  { href: "/admin/orders?tab=active", label: "Active orders", icon: Receipt, tab: "active" },
  {
    href: "/admin/orders?tab=completed",
    label: "Completed orders",
    icon: CheckCircle2,
    tab: "completed",
  },
  { href: "/admin/categories", label: "Categories", icon: Tags, tab: undefined },
  { href: "/admin/products", label: "Products", icon: UtensilsCrossed, tab: undefined },
  { href: "/admin/qr", label: "QR Codes", icon: QrCode, tab: undefined },
  { href: "/admin/delivery", label: "Delivery", icon: Truck, tab: undefined },
  { href: "/admin/payment", label: "Payments", icon: CreditCard, tab: undefined },
  { href: "/admin/settings", label: "Restaurant", icon: Settings, tab: undefined },
];

export default function Sidebar({
  restaurantName,
  activeOrders = 0,
}: {
  restaurantName: string;
  activeOrders?: number;
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const currentTab = params.get("tab") ?? "active";

  const nav = (
    <nav className="flex-1 space-y-1 px-3">
      {NAV.map((item) => {
        const base = item.href.split("?")[0];
        const active =
          pathname === base && (item.tab === undefined || item.tab === currentTab);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-white/10 text-white shadow-inner"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <item.icon size={17} />
            {item.label}
            {item.tab === "active" && activeOrders > 0 ? (
              <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
                {activeOrders}
              </span>
            ) : (
              active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400" />
            )}
          </Link>
        );
      })}
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-2.5 px-6 py-6">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-rose-500 to-orange-400 text-white shadow-lg">
        <Store size={18} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-white">{restaurantName}</p>
        <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500">QR Order Engine</p>
      </div>
    </div>
  );

  const footer = (
    <form action={logoutAction} className="p-3">
      <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-rose-300">
        <LogOut size={17} /> Sign out
      </button>
    </form>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-slate-950 lg:flex">
        {brand}
        {nav}
        {footer}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-slate-600">
          <Menu size={20} />
        </button>
        <span className="text-sm font-bold">{restaurantName}</span>
        <Link href="/menu/dine-in" className="text-xs font-semibold text-slate-500">
          View menu
        </Link>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-slate-950">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-5 text-slate-500"
            >
              <X size={18} />
            </button>
            {brand}
            {nav}
            {footer}
          </aside>
        </div>
      )}
    </>
  );
}
