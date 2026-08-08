import AdminLoginPageClient from "@/components/admin/login-page";
import { getInstallState } from "@/lib/install/config";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  const state = getInstallState();

  if (!state.installed) {
    redirect("/install");
  }

  return <AdminLoginPageClient />;
}
