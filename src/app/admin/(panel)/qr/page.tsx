import QrManager from "@/components/admin/qr-manager";
import { getBaseUrl } from "@/lib/base-url";
import { settingsRepository } from "@/lib/repositories/settings.repository";

export const dynamic = "force-dynamic";

export default async function QrPage() {
  const [settings, baseUrl] = await Promise.all([settingsRepository.get(), getBaseUrl()]);
  return (
    <QrManager
      baseUrl={baseUrl}
      restaurantName={settings.restaurantName}
      themeColor={settings.themeColor}
    />
  );
}
