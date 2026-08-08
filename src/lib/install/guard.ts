import { redirect } from "next/navigation";
import { getInstallState } from "@/lib/install/config";

function isPublicPath(pathname: string): boolean {
  return pathname === "/install" || pathname.startsWith("/api/install");
}

export function enforceInstallGate(pathname: string): void {
  const state = getInstallState();

  if (!state.installed) {
    if (isPublicPath(pathname)) {
      return;
    }
    redirect("/install");
    return;
  }

  if (pathname === "/install") {
    redirect("/");
  }
}
