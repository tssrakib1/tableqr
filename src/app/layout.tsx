import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getInstallState } from "@/lib/install/config";
import "./globals.css";

export const metadata: Metadata = {
  title: "QRDine — QR Menu & Order Management",
  description:
    "Two QR codes. Dine-in and delivery ordering, cash and mobile payments, and a live admin order queue.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const state = getInstallState();

  if (!state.installed) {
    return (
      <html lang="en">
        <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
