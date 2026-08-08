import { db } from "@/db";
import { categories, products, type Category, type Product } from "@/db/schema";
import { and, asc, eq } from "drizzle-orm";

export const categoryRepository = {
  all(): Promise<Category[]> {
    return db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.id));
  },

  active(): Promise<Category[]> {
    return db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.sortOrder), asc(categories.id));
  },

  async find(id: number): Promise<Category | undefined> {
    const [row] = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
    return row;
  },

  async create(values: typeof categories.$inferInsert): Promise<Category> {
    const result = await db.insert(categories).values(values);
    const [row] = await db.select().from(categories).where(eq(categories.id, (result as { insertId?: number }).insertId ?? 0)).limit(1);
    return row;
  },

  async update(id: number, values: Partial<typeof categories.$inferInsert>): Promise<void> {
    await db.update(categories).set(values).where(eq(categories.id, id));
  },

  async destroy(id: number): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  },
};

export const productRepository = {
  all(): Promise<Product[]> {
    return db
      .select()
      .from(products)
      .orderBy(asc(products.sortOrder), asc(products.id));
  },

  async find(id: number): Promise<Product | undefined> {
    const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return row;
  },

  byIds(ids: number[]): Promise<Product[]> {
    if (ids.length === 0) return Promise.resolve([]);
    return db.select().from(products).where(eq(products.isAvailable, true)).then((rows) =>
      rows.filter((row) => ids.includes(row.id)),
    );
  },

  /** Products available on the public menu, joined with their active category. */
  menu(): Promise<Array<Product & { categoryName: string }>> {
    return db
      .select({
        id: products.id,
        categoryId: products.categoryId,
        name: products.name,
        description: products.description,
        imageUrl: products.imageUrl,
        price: products.price,
        isAvailable: products.isAvailable,
        sortOrder: products.sortOrder,
        createdAt: products.createdAt,
        categoryName: categories.name,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(categories.isActive, true)))
      .orderBy(asc(categories.sortOrder), asc(products.sortOrder), asc(products.id));
  },

  async create(values: typeof products.$inferInsert): Promise<Product> {
    const result = await db.insert(products).values(values);
    const [row] = await db.select().from(products).where(eq(products.id, (result as { insertId?: number }).insertId ?? 0)).limit(1);
    return row;
  },

  async update(id: number, values: Partial<typeof products.$inferInsert>): Promise<void> {
    await db.update(products).set(values).where(eq(products.id, id));
  },

  async destroy(id: number): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  },
};
