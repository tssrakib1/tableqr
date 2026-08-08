"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { Category, Product } from "@/db/schema";
import {
  deleteProductAction,
  saveProductAction,
  toggleProductAction,
  type FormState,
} from "@/app/admin/actions";
import {
  Alert,
  ImageField,
  Input,
  Modal,
  Select,
  SubmitButton,
  Textarea,
  Toggle,
} from "@/components/admin/ui";
import { money } from "@/lib/format";

const initial: FormState = {};

export default function ProductsManager({
  products,
  categories,
  symbol,
}: {
  products: Product[];
  categories: Category[];
  symbol: string;
}) {
  const [state, formAction] = useActionState(saveProductAction, initial);
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<number | "all">("all");

  useEffect(() => {
    if (!state.ok) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setOpen(false);
      setEditing(null);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [state.ok]);

  const categoryName = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const visible = products.filter((p) => {
    const q = query.trim().toLowerCase();
    return (
      (filter === "all" || p.categoryId === filter) && (!q || p.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Products</h1>
          <p className="text-sm text-slate-500">{products.length} dishes on your digital menu.</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          disabled={categories.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-slate-800 disabled:opacity-50"
        >
          <Plus size={16} /> New product
        </button>
      </div>

      {categories.length === 0 && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs font-medium text-amber-700">
          Create a category first, then add products to it.
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-900"
          />
        </div>
        <select
          value={String(filter)}
          onChange={(e) => setFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-900"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((product) => (
          <article
            key={product.id}
            className="card-hover animate-fade-up overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5"
          >
            <div className="relative h-36 w-full bg-slate-100">
              {product.imageUrl ? (
                <Image src={product.imageUrl} alt={product.name} fill unoptimized className="object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center text-3xl">🍽️</div>
              )}
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                {categoryName.get(product.categoryId) ?? "—"}
              </span>
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">{product.name}</h3>
                <span className="shrink-0 text-sm font-black text-slate-900">
                  {money(product.price, symbol)}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">{product.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <form action={toggleProductAction}>
                  <input type="hidden" name="id" value={product.id} />
                  <button
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                      product.isAvailable
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-rose-50 text-rose-500"
                    }`}
                  >
                    {product.isAvailable ? "Available" : "Out of stock"}
                  </button>
                </form>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditing(product);
                      setOpen(true);
                    }}
                    className="rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                  >
                    <Pencil size={13} />
                  </button>
                  <form action={deleteProductAction}>
                    <input type="hidden" name="id" value={product.id} />
                    <button className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100">
                      <Trash2 size={13} />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {visible.length === 0 && (
        <p className="rounded-2xl bg-white py-14 text-center text-sm text-slate-400 shadow-sm ring-1 ring-slate-900/5">
          No products found.
        </p>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit product" : "New product"}>
        <form action={formAction} className="space-y-4">
          <Alert state={state} />
          <input type="hidden" name="id" value={editing?.id ?? 0} />
          <ImageField
            name="imageUrl"
            label="Product image"
            defaultValue={editing?.imageUrl ?? ""}
            aspect="wide"
          />
          <Input label="Name" name="name" defaultValue={editing?.name ?? ""} required />
          <Select label="Category" name="categoryId" defaultValue={editing?.categoryId ?? ""}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Textarea
            label="Description"
            name="description"
            rows={3}
            defaultValue={editing?.description ?? ""}
            placeholder="Short, appetizing description"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label={`Price (${symbol})`}
              name="price"
              type="number"
              step="0.01"
              min={0}
              defaultValue={editing?.price ?? ""}
              required
            />
            <Input
              label="Sort order"
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={editing?.sortOrder ?? 0}
            />
          </div>
          <Toggle
            name="isAvailable"
            label="Available"
            description="Turn off to show as out of stock"
            defaultChecked={editing ? editing.isAvailable : true}
          />
          <SubmitButton className="w-full">
            {editing ? "Update product" : "Create product"}
          </SubmitButton>
        </form>
      </Modal>
    </div>
  );
}
