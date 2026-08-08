"use client";

import { useState } from "react";
import { Copy, Download, FileText, QrCode, Utensils, Truck } from "lucide-react";

type Kind = "dine-in" | "delivery";

export default function QrManager({
  baseUrl,
  restaurantName,
  themeColor,
}: {
  baseUrl: string;
  restaurantName: string;
  themeColor: string;
}) {
  const [table, setTable] = useState("");
  const [copied, setCopied] = useState("");

  const link = (kind: Kind) =>
    kind === "dine-in"
      ? `${baseUrl}/menu/dine-in${table ? `?table=${encodeURIComponent(table)}` : ""}`
      : `${baseUrl}/menu/delivery`;

  const qrSrc = (kind: Kind) =>
    `/api/qr?type=${kind}&size=520${kind === "dine-in" && table ? `&table=${encodeURIComponent(table)}` : ""}`;

  async function downloadPdf(kind: Kind) {
    const { jsPDF } = await import("jspdf");
    const res = await fetch(`${qrSrc(kind)}&size=900`);
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.readAsDataURL(blob);
    });

    const doc = new jsPDF({ unit: "mm", format: "a4" });
    doc.setFillColor(themeColor);
    doc.rect(0, 0, 210, 45, "F");
    doc.setTextColor("#ffffff");
    doc.setFontSize(24);
    doc.text(restaurantName, 105, 24, { align: "center" });
    doc.setFontSize(12);
    doc.text(kind === "dine-in" ? "Scan to order at your table" : "Scan to order delivery", 105, 34, {
      align: "center",
    });

    doc.addImage(dataUrl, "PNG", 50, 65, 110, 110);

    doc.setTextColor("#0f172a");
    doc.setFontSize(18);
    doc.text(
      kind === "dine-in" ? `DINE-IN${table ? ` · TABLE ${table}` : ""}` : "DELIVERY ORDER",
      105,
      192,
      { align: "center" },
    );
    doc.setFontSize(10);
    doc.setTextColor("#64748b");
    doc.text("1. Open your camera  2. Scan the QR  3. Order & pay online", 105, 204, {
      align: "center",
    });
    doc.text(link(kind), 105, 214, { align: "center" });
    doc.save(`${kind}${table && kind === "dine-in" ? `-table-${table}` : ""}-qr.pdf`);
  }

  function copy(kind: Kind) {
    void navigator.clipboard.writeText(link(kind));
    setCopied(kind);
    setTimeout(() => setCopied(""), 1800);
  }

  const cards: Array<{ kind: Kind; title: string; sub: string; icon: typeof Utensils }> = [
    {
      kind: "dine-in",
      title: "Dine-in QR",
      sub: "Place on tables · customers order from their seat",
      icon: Utensils,
    },
    {
      kind: "delivery",
      title: "Delivery QR",
      sub: "Facebook, banners, packaging · home delivery orders",
      icon: Truck,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black tracking-tight">QR codes</h1>
        <p className="text-sm text-slate-500">
          Two QR codes power the whole business — print them and start taking orders.
        </p>
      </div>

      <div className="animate-fade-up rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
        <label className="block max-w-xs">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Table number (optional, dine-in only)
          </span>
          <input
            value={table}
            onChange={(e) => setTable(e.target.value.replace(/[^0-9A-Za-z-]/g, ""))}
            placeholder="e.g. 7"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
          />
          <span className="mt-1 block text-[11px] text-slate-400">
            Generates a table-specific QR so the table number is auto-filled.
          </span>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((card) => (
          <div
            key={card.kind}
            className="card-hover animate-fade-up overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5"
          >
            <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              <div
                className="grid h-10 w-10 place-items-center rounded-xl text-white shadow"
                style={{ background: themeColor }}
              >
                <card.icon size={18} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">{card.title}</h2>
                <p className="text-xs text-slate-500">{card.sub}</p>
              </div>
            </header>

            <div className="p-5">
              <div className="mx-auto w-fit rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrSrc(card.kind)}
                  alt={`${card.title}`}
                  width={220}
                  height={220}
                  className="h-[220px] w-[220px] rounded-lg bg-white"
                />
              </div>

              <p className="mt-3 break-all rounded-xl bg-slate-50 px-3 py-2 text-center text-[11px] text-slate-500">
                {link(card.kind)}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <a
                  href={`${qrSrc(card.kind)}&size=1000&download=1`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Download size={13} /> PNG
                </a>
                <button
                  onClick={() => downloadPdf(card.kind)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <FileText size={13} /> PDF
                </button>
                <button
                  onClick={() => copy(card.kind)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <Copy size={13} /> {copied === card.kind ? "Copied" : "Link"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="animate-fade-up flex items-start gap-3 rounded-2xl bg-slate-900 p-5 text-sm text-slate-300">
        <QrCode size={18} className="mt-0.5 shrink-0 text-emerald-400" />
        <p>
          Print the dine-in QR as a table tent and put the delivery QR on your Facebook page or
          packaging. Every scan opens the live menu — no app install required.
        </p>
      </div>
    </div>
  );
}
