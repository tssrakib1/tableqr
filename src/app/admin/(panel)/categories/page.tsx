import CategoriesManager from "@/components/admin/categories-manager";
import { categoryRepository, productRepository } from "@/lib/repositories/catalog.repository";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([
    categoryRepository.all(),
    productRepository.all(),
  ]);

  const counts = products.reduce<Record<number, number>>((acc, product) => {
    acc[product.categoryId] = (acc[product.categoryId] ?? 0) + 1;
    return acc;
  }, {});

  return <CategoriesManager categories={categories} counts={counts} />;
}
