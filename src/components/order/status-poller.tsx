"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Keeps the customer's order status in sync with the admin panel. */
export default function OrderStatusPoller({ intervalMs = 15000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => router.refresh(), intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}
