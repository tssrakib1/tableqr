import { PaymentForm } from "@/components/admin/settings-forms";
import { settingsRepository } from "@/lib/repositories/settings.repository";

export const dynamic = "force-dynamic";

export default async function PaymentPage() {
  const settings = await settingsRepository.get();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Payments</h1>
        <p className="text-sm text-slate-500">
          Configure cash and mobile transfer payment options for customer orders.
        </p>
      </div>
      <PaymentForm settings={settings} />
    </div>
  );
}
