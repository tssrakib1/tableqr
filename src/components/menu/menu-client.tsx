"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ClipboardCopy,
  Clock,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { money } from "@/lib/format";

export type MenuProduct = {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  imageUrl: string | null;
  price: string;
  isAvailable: boolean;
};

export type MenuCategory = { id: number; name: string };

export type MenuSettings = {
  restaurantName: string;
  tagline: string;
  logoUrl: string | null;
  coverUrl: string | null;
  address: string;
  phone: string;
  businessHours: string;
  themeColor: string;
  currencySymbol: string;
  deliveryEnabled: boolean;
  deliveryCharge: string;
  minimumOrder: string;
  cashPaymentEnabled: boolean;
  bkashEnabled: boolean;
  bkashNumber: string;
  bkashAccountType: string;
  bkashDescription: string;
  bkashDisplayName: string;
  bkashLogoUrl: string;
  nagadEnabled: boolean;
  nagadNumber: string;
  nagadAccountType: string;
  nagadDescription: string;
  nagadDisplayName: string;
  nagadLogoUrl: string;
  rocketEnabled: boolean;
  rocketNumber: string;
  rocketAccountType: string;
  rocketDescription: string;
  rocketDisplayName: string;
  rocketLogoUrl: string;
};

type CartLine = { quantity: number; note: string };

export default function MenuClient({
  settings,
  categories,
  products,
  mode,
  tableNumber,
}: {
  settings: MenuSettings;
  categories: MenuCategory[];
  products: MenuProduct[];
  mode: "dine_in" | "delivery";
  tableNumber: string;
}) {
  const symbol = settings.currencySymbol;
  const storageKey = `rqm-cart-${mode}`;
  const [cart, setCart] = useState<Record<number, CartLine>>({});
  const [hasHydratedCart, setHasHydratedCart] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | "all">("all");
  const [sheet, setSheet] = useState<null | "cart" | "checkout">(null);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "bkash" | "nagad" | "rocket">(() => {
    if (settings.cashPaymentEnabled) return "cash";
    if (settings.bkashEnabled) return "bkash";
    if (settings.nagadEnabled) return "nagad";
    if (settings.rocketEnabled) return "rocket";
    return "cash";
  });
  const [noteFor, setNoteFor] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    table: tableNumber,
    note: "",
    senderNumber: "",
    transactionId: "",
    paymentNote: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Lock body scrolling while sheet (cart/checkout) or note modal is open
  useEffect(() => {
    if (typeof window === "undefined") return;
    const open = sheet !== null || noteFor !== null;
    if (open) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [sheet, noteFor]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) {
          setCart(JSON.parse(raw) as Record<number, CartLine>);
        }
      } catch {
        // Keep the empty default cart when localStorage is unavailable or invalid.
      } finally {
        setHasHydratedCart(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [storageKey]);

  useEffect(() => {
    if (typeof window === "undefined" || !hasHydratedCart) return;
    window.localStorage.setItem(storageKey, JSON.stringify(cart));
  }, [cart, hasHydratedCart, storageKey]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = activeCategory === "all" || p.categoryId === activeCategory;
      const matchQ =
        !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, search, activeCategory]);

  const grouped = useMemo(() => {
    return categories
      .map((c) => ({ category: c, items: filtered.filter((p) => p.categoryId === c.id) }))
      .filter((g) => g.items.length > 0);
  }, [categories, filtered]);

  const cartLines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, line]) => {
          const product = products.find((p) => p.id === Number(id));
          return product ? { product, ...line } : null;
        })
        .filter((v): v is { product: MenuProduct; quantity: number; note: string } => v !== null),
    [cart, products],
  );

  const subtotal = cartLines.reduce((sum, l) => sum + Number(l.product.price) * l.quantity, 0);
  const deliveryCharge = mode === "delivery" ? Number(settings.deliveryCharge) : 0;
  const total = subtotal + deliveryCharge;
  const itemCount = cartLines.reduce((n, l) => n + l.quantity, 0);
  const minOrder = Number(settings.minimumOrder);
  const belowMinimum = mode === "delivery" && subtotal < minOrder;

  const paymentMethods = [
    {
      value: "cash" as const,
      label: "Cash",
      description: "Pay at pickup",
      enabled: settings.cashPaymentEnabled,
    },
    {
      value: "bkash" as const,
      label: settings.bkashDisplayName || "bKash",
      description: "Send mobile transfer",
      enabled: settings.bkashEnabled,
    },
    {
      value: "nagad" as const,
      label: settings.nagadDisplayName || "Nagad",
      description: "Send mobile transfer",
      enabled: settings.nagadEnabled,
    },
    {
      value: "rocket" as const,
      label: settings.rocketDisplayName || "Rocket",
      description: "Send mobile transfer",
      enabled: settings.rocketEnabled,
    },
  ].filter((method) => method.enabled);

  const selectedPaymentMethod = useMemo(() => {
    if (paymentMethods.some((method) => method.value === paymentMethod)) {
      return paymentMethod;
    }
    return paymentMethods.length > 0 ? paymentMethods[0].value : paymentMethod;
  }, [paymentMethods, paymentMethod]);

  const paymentProvider = useMemo(() => {
    if (selectedPaymentMethod === "bkash") {
      return {
        name: settings.bkashDisplayName || "bKash",
        logoUrl: settings.bkashLogoUrl || "",
        number: settings.bkashNumber,
        accountType: settings.bkashAccountType || "Personal",
        description: settings.bkashDescription || "Send Money Here. It is a personal number.",
      };
    }
    if (selectedPaymentMethod === "nagad") {
      return {
        name: settings.nagadDisplayName || "Nagad",
        logoUrl: settings.nagadLogoUrl || "",
        number: settings.nagadNumber,
        accountType: settings.nagadAccountType || "Personal",
        description: settings.nagadDescription || "Send Money Here. It is a personal number.",
      };
    }
    if (selectedPaymentMethod === "rocket") {
      return {
        name: settings.rocketDisplayName || "Rocket",
        logoUrl: settings.rocketLogoUrl || "",
        number: settings.rocketNumber,
        accountType: settings.rocketAccountType || "Personal",
        description: settings.rocketDescription || "Send Money Here. It is a personal number.",
      };
    }
    return null;
  }, [selectedPaymentMethod, settings]);

  const copyNumber = async (number: string) => {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const setQty = (id: number, delta: number) => {
    setCart((prev) => {
      const current = prev[id] ?? { quantity: 0, note: "" };
      const quantity = current.quantity + delta;
      const next = { ...prev };
      if (quantity <= 0) delete next[id];
      else next[id] = { ...current, quantity };
      return next;
    });
  };

  const setNote = (id: number, note: string) =>
    setCart((prev) => ({ ...prev, [id]: { ...(prev[id] ?? { quantity: 1 }), note } }));

  async function submitOrder() {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: mode,
          tableNumber: form.table,
          customerName: form.name,
          customerPhone: form.phone,
          address: form.address,
          note: form.note,
          paymentMethod: selectedPaymentMethod,
          paymentSenderNumber: form.senderNumber,
          paymentTransactionId: form.transactionId,
          paymentNote: form.paymentNote,
          items: cartLines.map((l) => ({
            productId: l.product.id,
            quantity: l.quantity,
            note: l.note ?? "",
          })),
        }),
      });
      const data = (await res.json()) as { redirectUrl?: string; error?: string };
      if (!res.ok || !data.redirectUrl) {
        setError(data.error ?? "Could not place the order. Please try again.");
        setSubmitting(false);
        return;
      }
      window.localStorage.removeItem(storageKey);
      window.location.href = data.redirectUrl;
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  const noteProduct = noteFor !== null ? products.find((p) => p.id === noteFor) : null;

  return (
    <div
      className="min-h-screen bg-slate-50 pb-32"
      style={{ ["--brand" as string]: settings.themeColor }}
    >
      {/* Cover */}
      <header className="relative h-52 w-full overflow-hidden sm:h-72">
        {settings.coverUrl ? (
          <Image
            src={settings.coverUrl}
            alt={settings.restaurantName}
            fill
            priority
            unoptimized
            className="object-cover"
          />
        ) : (
          <div className="brand-gradient h-full w-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-3xl items-end gap-4 px-5 pb-5">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-white/70 bg-white shadow-lg">
            {settings.logoUrl ? (
              <Image
                src={settings.logoUrl}
                alt="logo"
                width={80}
                height={80}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="brand-gradient flex h-full w-full items-center justify-center text-xl font-black text-white">
                {settings.restaurantName.slice(0, 1)}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 pb-1 text-white">
            <h1 className="truncate text-2xl font-bold tracking-tight">{settings.restaurantName}</h1>
            <p className="truncate text-sm text-white/80">{settings.tagline}</p>
          </div>
          <span
            className="mb-1 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow"
            style={{ background: settings.themeColor }}
          >
            {mode === "dine_in" ? `Dine in${tableNumber ? ` · T${tableNumber}` : ""}` : "Delivery"}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-5">
        <div className="-mt-4 flex flex-wrap gap-x-4 gap-y-1 rounded-2xl bg-white p-4 text-xs text-slate-500 shadow-sm ring-1 ring-slate-900/5">
          {settings.businessHours && (
            <span className="inline-flex items-center gap-1.5">
              <Clock size={13} /> {settings.businessHours}
            </span>
          )}
          {settings.address && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={13} /> {settings.address}
            </span>
          )}
        </div>

        {/* Search */}
        <div className="sticky top-0 z-20 -mx-5 bg-slate-50/90 px-5 pb-3 pt-4 backdrop-blur">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for dishes…"
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20"
            />
          </div>
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
            <CategoryPill
              active={activeCategory === "all"}
              color={settings.themeColor}
              onClick={() => setActiveCategory("all")}
              label="All"
            />
            {categories.map((c) => (
              <CategoryPill
                key={c.id}
                active={activeCategory === c.id}
                color={settings.themeColor}
                onClick={() => setActiveCategory(c.id)}
                label={c.name}
              />
            ))}
          </div>
        </div>

        {/* Menu */}
        {grouped.length === 0 ? (
          <p className="py-20 text-center text-sm text-slate-500">No dishes match your search.</p>
        ) : (
          grouped.map((group) => (
            <section key={group.category.id} className="mb-8">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
                {group.category.name}
              </h2>
              <div className="grid gap-3">
                {group.items.map((product) => {
                  const line = cart[product.id];
                  return (
                    <article
                      key={product.id}
                      className="card-hover animate-fade-up flex gap-3 overflow-hidden rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-900/5"
                    >
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                        {product.imageUrl ? (
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-2xl">
                            🍽️
                          </div>
                        )}
                        {!product.isAvailable && (
                          <div className="absolute inset-0 grid place-items-center bg-slate-900/60 text-[10px] font-bold uppercase text-white">
                            Out of stock
                          </div>
                        )}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <h3 className="truncate text-sm font-semibold text-slate-900">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                          {product.description}
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <span
                            className="text-base font-bold"
                            style={{ color: settings.themeColor }}
                          >
                            {money(product.price, symbol)}
                          </span>
                          {!product.isAvailable ? (
                            <span className="text-xs font-medium text-slate-400">Unavailable</span>
                          ) : line ? (
                            <div className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
                              <IconBtn onClick={() => setQty(product.id, -1)}>
                                <Minus size={14} />
                              </IconBtn>
                              <span className="w-6 text-center text-sm font-bold">
                                {line.quantity}
                              </span>
                              <IconBtn
                                filled
                                color={settings.themeColor}
                                onClick={() => setQty(product.id, 1)}
                              >
                                <Plus size={14} />
                              </IconBtn>
                            </div>
                          ) : (
                            <button
                              onClick={() => setQty(product.id, 1)}
                              className="rounded-full px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition active:scale-95"
                              style={{ background: settings.themeColor }}
                            >
                              Add
                            </button>
                          )}
                        </div>
                        {line && (
                          <button
                            onClick={() => setNoteFor(product.id)}
                            className="mt-1 self-start text-[11px] font-medium text-slate-400 underline-offset-2 hover:underline"
                          >
                            {line.note ? `📝 ${line.note}` : "+ Add cooking instructions"}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>

      {/* Floating cart bar */}
      {itemCount > 0 && sheet === null && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-3xl p-4">
          <button
            onClick={() => setSheet("cart")}
            className="animate-pop flex w-full items-center justify-between rounded-2xl px-5 py-4 text-white shadow-2xl transition active:scale-[0.99]"
            style={{ background: settings.themeColor }}
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold">
              <ShoppingBag size={18} /> {itemCount} item{itemCount > 1 ? "s" : ""}
            </span>
            <span className="text-sm font-bold">View cart · {money(total, symbol)}</span>
          </button>
        </div>
      )}

      {/* Note modal */}
      {noteProduct && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-slate-950/50 p-0 sm:place-items-center sm:p-6">
          <div className="animate-sheet w-full max-w-md rounded-t-3xl bg-white p-5 sm:rounded-3xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold">Cooking instructions</h3>
              <button onClick={() => setNoteFor(null)} className="text-slate-400">
                <X size={18} />
              </button>
            </div>
            <p className="mb-2 text-xs text-slate-500">{noteProduct.name}</p>
            <textarea
              autoFocus
              rows={3}
              value={cart[noteProduct.id]?.note ?? ""}
              onChange={(e) => setNote(noteProduct.id, e.target.value)}
              placeholder="e.g. extra spicy, no onion, less oil…"
              className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-[var(--brand)]"
            />
            <button
              onClick={() => setNoteFor(null)}
              className="mt-3 w-full rounded-2xl py-3 text-sm font-semibold text-white"
              style={{ background: settings.themeColor }}
            >
              Save note
            </button>
          </div>
        </div>
      )}

      {/* Cart / checkout sheet */}
      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center min-h-0 overflow-y-auto bg-slate-950/50 sm:items-center sm:p-6">
          <div className="animate-sheet w-full max-w-lg max-h-[calc(100svh-4rem)] min-h-0 flex flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl">
            <div className="shrink-0 flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-bold">
                {sheet === "cart" ? "Your order" : "Checkout"}
              </h3>
              <button onClick={() => setSheet(null)} className="text-slate-400">
                <X size={18} />
              </button>
            </div>

            <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 pb-[max(4rem,env(safe-area-inset-bottom))]">
              {sheet === "cart" ? (
                cartLines.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">Your cart is empty.</p>
                ) : (
                  <ul className="space-y-3">
                    {cartLines.map((l) => (
                      <li key={l.product.id} className="flex items-start gap-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          {l.product.imageUrl && (
                            <Image
                              src={l.product.imageUrl}
                              alt={l.product.name}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{l.product.name}</p>
                          <p className="text-xs text-slate-500">
                            {money(l.product.price, symbol)} × {l.quantity}
                          </p>
                          {l.note && <p className="text-[11px] text-slate-400">📝 {l.note}</p>}
                        </div>
                        <div className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
                          <IconBtn onClick={() => setQty(l.product.id, -1)}>
                            {l.quantity === 1 ? <Trash2 size={13} /> : <Minus size={13} />}
                          </IconBtn>
                          <span className="w-5 text-center text-xs font-bold">{l.quantity}</span>
                          <IconBtn
                            filled
                            color={settings.themeColor}
                            onClick={() => setQty(l.product.id, 1)}
                          >
                            <Plus size={13} />
                          </IconBtn>
                        </div>
                      </li>
                    ))}
                  </ul>
                )
              ) : (
                <div className="space-y-3">
                  {mode === "dine_in" ? (
                    <Field
                      label="Table number"
                      value={form.table}
                      onChange={(v) => setForm({ ...form, table: v })}
                      placeholder="e.g. 12"
                    />
                  ) : (
                    <>
                      <Field
                        label="Full name *"
                        value={form.name}
                        onChange={(v) => setForm({ ...form, name: v })}
                        placeholder="Your name"
                      />
                      <Field
                        label="Phone *"
                        value={form.phone}
                        onChange={(v) => setForm({ ...form, phone: v })}
                        placeholder="01XXXXXXXXX"
                      />
                      <Field
                        label="Delivery address *"
                        value={form.address}
                        onChange={(v) => setForm({ ...form, address: v })}
                        placeholder="House, road, area"
                        textarea
                      />
                    </>
                  )}
                  {mode === "dine_in" && (
                    <Field
                      label="Your name (optional)"
                      value={form.name}
                      onChange={(v) => setForm({ ...form, name: v })}
                      placeholder="Name"
                    />
                  )}
                  <Field
                    label="Order note (optional)"
                    value={form.note}
                    onChange={(v) => setForm({ ...form, note: v })}
                    placeholder="Anything else the kitchen should know?"
                    textarea
                  />

                  {sheet === "checkout" && (
                    <div className="space-y-3">
                      <div className="grid gap-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Payment method
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {paymentMethods.length > 0 ? (
                            paymentMethods.map((method) => (
                              <button
                                key={method.value}
                                type="button"
                                onClick={() => setPaymentMethod(method.value)}
                                className={`rounded-2xl border px-3 py-3 text-left text-sm font-semibold transition ${
                                  selectedPaymentMethod === method.value
                                    ? "border-[var(--brand)] bg-[color:var(--brand)]/10 text-slate-900"
                                    : "border-slate-200 bg-white text-slate-600"
                                }`}
                              >
                                <div className="font-bold">{method.label}</div>
                                <div className="mt-1 text-xs font-medium text-slate-500">
                                  {method.description}
                                </div>
                              </button>
                            ))
                          ) : (
                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                              Manual payments are currently disabled. Please contact the restaurant to place your order.
                            </div>
                          )}
                        </div>
                      </div>
                      {selectedPaymentMethod === "cash" ? (
                        <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600 ring-1 ring-slate-200">
                          Pay with cash upon collection.
                        </div>
                      ) : (
                        <div className="grid gap-3">
                          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-slate-800 shadow-sm sm:p-5">
                            <div className="flex items-center justify-between gap-4">
                              <div>
                                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                                  Payment provider
                                </p>
                                <p className="mt-2 text-xl font-bold text-slate-900">
                                  {paymentProvider?.name ?? "Payment details"}
                                </p>
                              </div>
                              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm">
                                {paymentProvider?.logoUrl ? (
                                  <Image
                                    src={paymentProvider.logoUrl}
                                    alt={paymentProvider.name ?? "Payment logo"}
                                    width={40}
                                    height={40}
                                    unoptimized
                                    className="h-10 w-10 rounded-2xl object-cover"
                                  />
                                ) : (
                                  <span className="text-lg font-bold">{paymentProvider?.name?.[0] ?? "P"}</span>
                                )}
                              </div>
                            </div>

                            <div className="mt-4 space-y-3 text-sm text-slate-600">
                              <div className="grid gap-2 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                                <div>
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                                    Number
                                  </p>
                                  <p className="mt-1 text-lg font-semibold text-slate-900">
                                    {paymentProvider?.number || "Not provided"}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => paymentProvider?.number && copyNumber(paymentProvider.number)}
                                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                                >
                                  <ClipboardCopy className="h-4 w-4" />
                                  {copied ? "Copied!" : "Copy"}
                                </button>
                              </div>

                              <div className="grid gap-1">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                                  Account type
                                </p>
                                <p className="text-sm font-medium text-slate-900">
                                  {paymentProvider?.accountType || "Personal"}
                                </p>
                              </div>

                              <div className="grid gap-1">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                                  Description
                                </p>
                                <p className="text-sm leading-6 text-slate-700">
                                  {paymentProvider?.description}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="grid gap-2 rounded-2xl bg-white p-3 ring-1 ring-slate-200">
                            <Field
                              label="Sender number *"
                              value={form.senderNumber}
                              onChange={(v) => setForm({ ...form, senderNumber: v })}
                              placeholder="01XXXXXXXXX"
                            />
                            <Field
                              label="Transaction ID *"
                              value={form.transactionId}
                              onChange={(v) => setForm({ ...form, transactionId: v })}
                              placeholder="Txn reference"
                            />
                            <Field
                              label="Payment note (optional)"
                              value={form.paymentNote}
                              onChange={(v) => setForm({ ...form, paymentNote: v })}
                              placeholder="Any extra detail"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </main>

            <footer
              className="shrink-0 bg-white border-t px-5 py-4 z-10"
            >
              <dl className="mb-3 space-y-1 text-sm">
                <Row label="Subtotal" value={money(subtotal, symbol)} />
                {mode === "delivery" && (
                  <Row label="Delivery charge" value={money(deliveryCharge, symbol)} />
                )}
                <Row label="Total" value={money(total, symbol)} bold />
              </dl>
              {belowMinimum && (
                <p className="mb-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
                  Minimum delivery order is {money(minOrder, symbol)}. Add{" "}
                  {money(minOrder - subtotal, symbol)} more.
                </p>
              )}
              {error && (
                <p className="mb-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}
              <button
                disabled={
                  cartLines.length === 0 || belowMinimum || submitting || paymentMethods.length === 0
                }
                onClick={() => (sheet === "cart" ? setSheet("checkout") : submitOrder())}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-lg transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                style={{ background: settings.themeColor }}
              >
                {submitting ? (
                  "Placing order…"
                ) : sheet === "cart" ? (
                  "Continue"
                ) : paymentMethod === "cash" ? (
                  "Place order"
                ) : (
                  "Place order"
                )}
              </button>
              <p className="mt-2 text-center text-[11px] text-slate-400">
                Manual payment confirmation · cash, bKash, Nagad, or Rocket
              </p>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryPill({
  active,
  label,
  color,
  onClick,
}: {
  active: boolean;
  label: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
        active ? "text-white shadow" : "bg-white text-slate-600 ring-1 ring-slate-200"
      }`}
      style={active ? { background: color } : undefined}
    >
      {label}
    </button>
  );
}

function IconBtn({
  children,
  onClick,
  filled,
  color,
}: {
  children: React.ReactNode;
  onClick: () => void;
  filled?: boolean;
  color?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`grid h-7 w-7 place-items-center rounded-full transition active:scale-90 ${
        filled ? "text-white shadow" : "bg-white text-slate-600 shadow-sm"
      }`}
      style={filled ? { background: color } : undefined}
    >
      {children}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  textarea,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  textarea?: boolean;
}) {
  const cls =
    "w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/15";
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
      {textarea ? (
        <textarea
          rows={2}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={cls}
        />
      ) : (
        <input
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={cls}
        />
      )}
    </label>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "text-base font-bold" : "text-slate-600"}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
