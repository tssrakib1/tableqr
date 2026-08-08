import "dotenv/config";
import { eq } from "drizzle-orm";
import { db, pool } from "@/db";
import { categories, products, settings } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { slugify } from "@/lib/format";

const COVER =
  "https://images.pexels.com/photos/26925530/pexels-photo-26925530.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200";

const DATA: Array<{
  category: string;
  sortOrder: number;
  items: Array<{ name: string; description: string; price: number; image: string }>;
}> = [
  {
    category: "Signature Burgers",
    sortOrder: 1,
    items: [
      {
        name: "Ember Smash Burger",
        description: "Double smashed beef patty, aged cheddar, house ember sauce, brioche bun.",
        price: 480,
        image:
          "https://images.pexels.com/photos/14773004/pexels-photo-14773004.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      },
      {
        name: "Crispy Chicken Burger",
        description: "Buttermilk fried chicken thigh, slaw, spicy mayo, pickles.",
        price: 420,
        image:
          "https://images.pexels.com/photos/32524109/pexels-photo-32524109.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      },
    ],
  },
  {
    category: "Wood-fired Pizza",
    sortOrder: 2,
    items: [
      {
        name: "Margherita Classica",
        description: "San Marzano tomato, fior di latte, fresh basil, cold-pressed olive oil.",
        price: 690,
        image:
          "https://images.pexels.com/photos/14966000/pexels-photo-14966000.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      },
      {
        name: "Truffle Mushroom Pizza",
        description: "Wild mushrooms, mozzarella, truffle cream, parmesan shavings.",
        price: 890,
        image:
          "https://images.pexels.com/photos/29405075/pexels-photo-29405075.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      },
      {
        name: "Hawaiian Sunset",
        description: "Smoked ham, caramelised pineapple, mozzarella, chilli honey drizzle.",
        price: 790,
        image:
          "https://images.pexels.com/photos/14333991/pexels-photo-14333991.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      },
    ],
  },
  {
    category: "Pasta & Mains",
    sortOrder: 3,
    items: [
      {
        name: "Seafood Marinara",
        description: "Prawns, squid and mussels tossed in a garlicky tomato linguine.",
        price: 950,
        image:
          "https://images.pexels.com/photos/6223229/pexels-photo-6223229.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      },
      {
        name: "Pesto Cream Penne",
        description: "Basil pesto, cream, sun-dried tomato, toasted pine nuts.",
        price: 720,
        image:
          "https://images.pexels.com/photos/35176579/pexels-photo-35176579.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      },
    ],
  },
  {
    category: "Mezze & Sides",
    sortOrder: 4,
    items: [
      {
        name: "Mediterranean Platter",
        description: "Hummus, muhammara, olives, warm pita and grilled halloumi.",
        price: 620,
        image:
          "https://images.pexels.com/photos/32538758/pexels-photo-32538758.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      },
    ],
  },
  {
    category: "Desserts",
    sortOrder: 5,
    items: [
      {
        name: "Classic Tiramisu",
        description: "Espresso-soaked savoiardi, mascarpone cream, cocoa dust.",
        price: 380,
        image:
          "https://images.pexels.com/photos/20150548/pexels-photo-20150548.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      },
    ],
  },
];

async function seed() {
  const existingSettings = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
  if (existingSettings.length === 0) {
    await db.insert(settings).values({
      id: 1,
      restaurantName: "Spice & Ember",
      tagline: "Wood-fired kitchen · Gulshan, Dhaka",
      coverUrl: COVER,
      address: "House 42, Road 11, Gulshan 2, Dhaka",
      phone: "+8801700000000",
      businessHours: "11:00 AM – 11:30 PM",
      themeColor: "#e11d48",
      currencySymbol: "৳",
      deliveryEnabled: true,
      deliveryCharge: "60.00",
      minimumOrder: "300.00",
      deliveryProvider: "manual",
      providerDisplayName: "",
      providerAccountId: "",
      providerApiKey: "",
      providerApiSecret: "",
      providerEndpoint: "",
      pandagoEnabled: false,
      pandagoEnvironment: "sandbox",
      pandagoApiKey: "",
      pandagoBaseUrl: "https://api.pandago.com",
      pandagoClientId: "",
      pandagoClientSecret: "",
      pandagoShopId: "",
      pandagoPickupLocationId: "",
      pandagoWebhookSecret: "",
      pandagoPickupName: "",
      pandagoPickupPhone: "",
      pandagoPickupAddress: "",
      pandagoPickupLatitude: "",
      pandagoPickupLongitude: "",
      pathaoEnabled: false,
      pathaoEnvironment: "sandbox",
      pathaoBaseUrl: "",
      pathaoClientId: "",
      pathaoClientSecret: "",
      pathaoUsername: "",
      pathaoPassword: "",
      pathaoStoreId: "",
      pathaoWebhookSecret: "",
      redxEnabled: false,
      redxBaseUrl: "",
      redxAccessToken: "",
      redxStoreId: "",
      redxWebhookSecret: "",
      steadfastEnabled: false,
      steadfastBaseUrl: "",
      steadfastApiKey: "",
      steadfastSecretKey: "",
      steadfastWebhookSecret: "",
      paperflyEnabled: false,
      paperflyBaseUrl: "",
      paperflyMerchantCode: "",
      paperflyUsername: "",
      paperflyPassword: "",
      paperflyWebhookSecret: "",
      ecourierEnabled: false,
      ecourierBaseUrl: "",
      ecourierApiKey: "",
      ecourierApiSecret: "",
      ecourierUserId: "",
      ecourierWebhookSecret: "",
      customEnabled: false,
      customProviderName: "",
      customBaseUrl: "",
      customCreateEndpoint: "",
      customStatusEndpoint: "",
      customCancelEndpoint: "",
      customAuthType: "",
      customApiKey: "",
      customApiSecret: "",
      customHeaderName: "",
      customWebhookSecret: "",
      cashPaymentEnabled: true,
      bkashEnabled: false,
      bkashNumber: "",
      bkashAccountType: "Personal",
      bkashDescription: "",
      bkashDisplayName: "bKash",
      bkashLogoUrl: "",
      nagadEnabled: false,
      nagadNumber: "",
      nagadAccountType: "Personal",
      nagadDescription: "",
      nagadDisplayName: "Nagad",
      nagadLogoUrl: "",
      rocketEnabled: false,
      rocketNumber: "",
      rocketAccountType: "Personal",
      rocketDescription: "",
      rocketDisplayName: "Rocket",
      rocketLogoUrl: "",
      adminPasswordHash: hashPassword(process.env.ADMIN_PASSWORD ?? "admin123"),
    });
  }

  const existingCategories = await db.select().from(categories);
  const existingProducts = await db.select().from(products);
  const hasSeededCatalog = existingCategories.some((category) =>
    DATA.some((group) => group.category === category.name),
  ) && existingProducts.length > 0;

  if (hasSeededCatalog) {
    console.log("Catalog already seeded — skipping.");
    await pool.end();
    return;
  }

  for (const group of DATA) {
    await db.insert(categories).values({
      name: group.category,
      slug: slugify(group.category),
      sortOrder: group.sortOrder,
      isActive: true,
    });
    const [createdCategory] = await db
      .select()
      .from(categories)
      .where(eq(categories.name, group.category))
      .limit(1);
    const categoryId = createdCategory?.id;
    if (!categoryId) {
      throw new Error(`Could not create category: ${group.category}`);
    }

    await db.insert(products).values(
      group.items.map((item, index) => ({
        categoryId,
        name: item.name,
        description: item.description,
        imageUrl: item.image,
        price: item.price.toFixed(2),
        isAvailable: true,
        sortOrder: index + 1,
      })),
    );
  }

  console.log("Seeded demo restaurant catalog.");
  await pool.end();
}

seed().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
