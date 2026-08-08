"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useFormStatus } from "react-dom";
import { ImagePlus, Loader2, X } from "lucide-react";

export function Card({
  title,
  description,
  children,
  actions,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="animate-fade-up rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            {title && <h2 className="text-sm font-bold text-slate-900">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function SubmitButton({
  children = "Save changes",
  variant = "primary",
  className = "",
}: {
  children?: ReactNode;
  variant?: "primary" | "danger" | "ghost";
  className?: string;
}) {
  const { pending } = useFormStatus();
  const styles =
    variant === "primary"
      ? "bg-slate-900 text-white hover:bg-slate-800"
      : variant === "danger"
        ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
        : "bg-slate-100 text-slate-700 hover:bg-slate-200";
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-60 ${styles} ${className}`}
    >
      {pending && <Loader2 size={15} className="animate-spin" />}
      {children}
    </button>
  );
}

export function Alert({ state }: { state: { ok?: boolean; error?: string; message?: string } }) {
  if (!state.error && !state.message) return null;
  return (
    <div
      className={`mb-4 rounded-xl px-4 py-2.5 text-xs font-medium ${
        state.error ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-700"
      }`}
    >
      {state.error ?? state.message}
    </div>
  );
}

export function Input({
  label,
  hint,
  id,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const inputId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  return (
    <label className="block" htmlFor={inputId}>
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
      <input
        {...props}
        id={inputId}
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
      />
      {hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}
    </label>
  );
}

export function Textarea({
  label,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
      <textarea
        {...props}
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
      />
    </label>
  );
}

export function Select({
  label,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
      <select
        {...props}
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
      >
        {children}
      </select>
    </label>
  );
}

export function Toggle({
  name,
  label,
  description,
  defaultChecked,
  onChange,
}: {
  name: string;
  label: string;
  description?: string;
  defaultChecked?: boolean;
  onChange?: (value: boolean) => void;
}) {
  const [on, setOn] = useState(Boolean(defaultChecked));
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        {description && <p className="text-xs text-slate-500">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => setOn((v) => {
          const next = !v;
          onChange?.(next);
          return next;
        })}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          on ? "bg-emerald-500" : "bg-slate-300"
        }`}
        aria-pressed={on}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            on ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
      <input type="hidden" name={name} value={on ? "on" : "off"} />
    </div>
  );
}

export function ImageField({
  name,
  label,
  defaultValue,
  aspect = "square",
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  aspect?: "square" | "wide";
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setUploading(true);
    setError("");
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/uploads", { method: "POST", body });
    const data = (await res.json()) as { url?: string; error?: string };
    if (data.url) setUrl(data.url);
    else setError(data.error ?? "Upload failed");
    setUploading(false);
  }

  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
      <div className="flex items-center gap-3">
        <div
          className={`relative shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200 ${
            aspect === "square" ? "h-20 w-20" : "h-20 w-36"
          }`}
        >
          {url ? (
            <Image src={url} alt={label} fill unoptimized className="object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-slate-300">
              <ImagePlus size={20} />
            </div>
          )}
          {url && (
            <button
              type="button"
              onClick={() => setUrl("")}
              className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-slate-900/70 text-white"
            >
              <X size={11} />
            </button>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <input
            name={name}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste image URL or upload"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-slate-900"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            {uploading ? <Loader2 size={13} className="animate-spin" /> : <ImagePlus size={13} />}
            {uploading ? "Uploading…" : "Upload image"}
          </button>
          {error && <p className="text-[11px] text-rose-600">{error}</p>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void upload(file);
        }}
      />
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-6">
      <div className="animate-sheet max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white sm:rounded-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
          <h3 className="text-sm font-bold">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
