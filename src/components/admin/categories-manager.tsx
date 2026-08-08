"use client";

import { useActionState, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Category } from "@/db/schema";
import {
  deleteCategoryAction,
  saveCategoryAction,
  toggleCategoryAction,
  type FormState,
} from "@/app/admin/actions";
import { Alert, Input, Modal, SubmitButton, Toggle } from "@/components/admin/ui";

const initial: FormState = {};

export default function CategoriesManager({
  categories,
  counts,
}: {
  categories: Category[];
  counts: Record<number, number>;
}) {
  const [state, formAction] = useActionState(saveCategoryAction, initial);
  const [editing, setEditing] = useState<Category | null>(null);
  const [open, setOpen] = useState(false);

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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Categories</h1>
          <p className="text-sm text-slate-500">Group your menu and control the tab order.</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-slate-800"
        >
          <Plus size={16} /> New category
        </button>
      </div>

      <div className="animate-fade-up overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
        {categories.length === 0 ? (
          <p className="px-5 py-14 text-center text-sm text-slate-400">No categories yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Name</th>
                <th className="px-5 py-2.5 font-semibold">Products</th>
                <th className="px-5 py-2.5 font-semibold">Sort</th>
                <th className="px-5 py-2.5 font-semibold">Status</th>
                <th className="px-5 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((category) => (
                <tr key={category.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{category.name}</td>
                  <td className="px-5 py-3 text-slate-500">{counts[category.id] ?? 0}</td>
                  <td className="px-5 py-3 text-slate-500">{category.sortOrder}</td>
                  <td className="px-5 py-3">
                    <form action={toggleCategoryAction}>
                      <input type="hidden" name="id" value={category.id} />
                      <button
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                          category.isActive
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {category.isActive ? "Active" : "Hidden"}
                      </button>
                    </form>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditing(category);
                          setOpen(true);
                        }}
                        className="rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                      >
                        <Pencil size={14} />
                      </button>
                      <form action={deleteCategoryAction}>
                        <input type="hidden" name="id" value={category.id} />
                        <button className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100">
                          <Trash2 size={14} />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit category" : "New category"}
      >
        <form action={formAction} className="space-y-4">
          <Alert state={state} />
          <input type="hidden" name="id" value={editing?.id ?? 0} />
          <Input
            label="Category name"
            name="name"
            defaultValue={editing?.name ?? ""}
            placeholder="e.g. Burgers"
            required
          />
          <Input
            label="Sort order"
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={editing?.sortOrder ?? 0}
          />
          <Toggle
            name="isActive"
            label="Visible on menu"
            description="Hidden categories are removed from the customer menu"
            defaultChecked={editing ? editing.isActive : true}
          />
          <SubmitButton className="w-full">
            {editing ? "Update category" : "Create category"}
          </SubmitButton>
        </form>
      </Modal>
    </div>
  );
}
