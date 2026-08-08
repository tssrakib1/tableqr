import { notFound, redirect } from "next/navigation";
import MenuClient from "@/components/menu/menu-client";
import { categoryRepository, productRepository } from "@/lib/repositories/catalog.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { getInstallState } from "@/lib/install/config";

export const dynamic = "force-dynamic";

export default async function MenuPage({
  params,
  searchParams,
}: {
  params: Promise<{ mode: string }>;
  searchParams: Promise<{ table?: string }>;
}) {
  const { mode } = await params;
  const { table } = await searchParams;
  const state = getInstallState();

  if (!state.installed) {
    redirect("/install");
  }

  if (mode !== "dine-in" && mode !== "delivery") notFound();
  const orderType = mode === "dine-in" ? "dine_in" : "delivery";

  const [settings, categories, products] = await Promise.all([
    settingsRepository.get(),
    categoryRepository.active(),
    productRepository.menu(),
  ]);

  if (orderType === "delivery" && !settings.deliveryEnabled) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-6">
        <div className="max-w-sm rounded-3xl bg-white p-8 text-center shadow-xl">
          <div className="mb-3 text-4xl">🛵</div>
          <h1 className="text-lg font-bold">Delivery is paused</h1>
          <p className="mt-2 text-sm text-slate-500">
            {settings.restaurantName} is not accepting delivery orders right now. Please scan the
            dine-in QR at the table or try again later.
          </p>
        </div>
      </main>
    );
  }

  return (
    <MenuClient
      mode={orderType}
      tableNumber={table ?? ""}
      settings={{
        restaurantName: settings.restaurantName,
        tagline: settings.tagline,
        logoUrl: settings.logoUrl,
        coverUrl: settings.coverUrl,
        address: settings.address,
        phone: settings.phone,
        businessHours: settings.businessHours,
        themeColor: settings.themeColor,
        currencySymbol: settings.currencySymbol,
        deliveryEnabled: settings.deliveryEnabled,
        deliveryCharge: settings.deliveryCharge,
        minimumOrder: settings.minimumOrder,
        cashPaymentEnabled: settings.cashPaymentEnabled,
        bkashEnabled: settings.bkashEnabled,
        bkashNumber: settings.bkashNumber,
        bkashAccountType: settings.bkashAccountType,
        bkashDescription: settings.bkashDescription,
        bkashDisplayName: settings.bkashDisplayName,
        bkashLogoUrl: settings.bkashLogoUrl,
        nagadEnabled: settings.nagadEnabled,
        nagadNumber: settings.nagadNumber,
        nagadAccountType: settings.nagadAccountType,
        nagadDescription: settings.nagadDescription,
        nagadDisplayName: settings.nagadDisplayName,
        nagadLogoUrl: settings.nagadLogoUrl,
        rocketEnabled: settings.rocketEnabled,
        rocketNumber: settings.rocketNumber,
        rocketAccountType: settings.rocketAccountType,
        rocketDescription: settings.rocketDescription,
        rocketDisplayName: settings.rocketDisplayName,
        rocketLogoUrl: settings.rocketLogoUrl,
      }}
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      products={products.map((p) => ({
        id: p.id,
        categoryId: p.categoryId,
        name: p.name,
        description: p.description,
        imageUrl: p.imageUrl,
        price: p.price,
        isAvailable: p.isAvailable,
      }))}
    />
  );
}
