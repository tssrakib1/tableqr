import { redirect } from "next/navigation";

export default function CompletedOrdersPage() {
  redirect("/admin/orders?tab=completed");
}
