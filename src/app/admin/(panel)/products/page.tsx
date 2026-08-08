import ProductsManager from "@/components/admin/products-manager";
import { categoryRepository, productRepository } from "@/lib/repositories/catalog.repository";
import { settingsRepository } from "@/lib/repositories/settings.repository";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [products, categories, settings] = await Promise.all([
    productRepository.all(),
    categoryRepository.all(),
    settingsRepository.get(),
  ]);

  return (
    <ProductsManager
      products={products}
      categories={categories}
      symbol={settings.currencySymbol}
    />
  );
}
