import { redirect } from "next/navigation";
import { isInstallerEnabled } from "@/lib/install/config";

export const dynamic = "force-dynamic";

export default function InstallLayout({ children }: { children: React.ReactNode }) {
  if (!isInstallerEnabled()) {
    redirect("/");
  }

  return <>{children}</>;
}
