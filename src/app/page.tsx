import { redirect } from "next/navigation";
import Link from "next/link";
import { getInstallState } from "@/lib/install/config";

export const dynamic = "force-dynamic";

export default function RootPage() {
  const state = getInstallState();

  if (!state.installed) {
    redirect("/install");
  }

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ marginBottom: '1rem', fontSize: '2rem' }}>QRDine</h1>
        <p style={{ marginBottom: '1.5rem' }}>The app is available at /menu/dine-in and /admin/login.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          <Link href="/menu/dine-in">Menu dine-in</Link>
          <Link href="/admin/login">Admin login</Link>
        </div>
      </div>
    </main>
  );
}
