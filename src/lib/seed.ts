import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { User } from "@/models/User";

// Load .env.local when running standalone via tsx
if (!process.env.DB_URL && !process.env.MONGODB_URI) {
  const envPath = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
    for (const line of lines) {
      const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match) {
        const key = match[1];
        const val = match[2].replace(/^["']|["']$/g, "");
        if (!process.env[key]) process.env[key] = val;
      }
    }
  }
}

interface RawProduct {
  id?: number;
  name: string;
  slug: string;
  description: string;
  price: unknown;
  stock?: number;
  category: string;
  subcategory?: string;
  brand: string;
  image: string;
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isActive?: boolean;
}

function getImageForTitle(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("mint chocolate")) {
    return "/images/products/mint-choco-icecream.jpg";
  }
  if (lower.includes("ice cream") || lower.includes("icecream")) {
    return "/images/products/ice-cream.jpg";
  }
  if (lower.includes("sketchbook")) {
    return "/images/products/sketchbook.png";
  }
  if (lower.includes("memory foam") || lower.includes("pillow")) {
    return "/images/products/memory-foam-pillow.jpg";
  }
  if (lower.includes("asian stir-fry") || lower.includes("asian stir fry")) {
    return "/images/products/asian-stir-fry.jpg";
  }
  if (lower.includes("grooming glove")) {
    return "/images/products/pet-grooming-gloves.jpg";
  }
  if (lower.includes("cold brew")) {
    return "/images/products/cold-brew-coffee.jpg";
  }
  if (lower.includes("zucchini noodle")) {
    return "/images/products/zucchini-noodles.jpg";
  }
  if (lower.includes("pleated midi dress")) {
    return "/images/products/pleated-midi-dress.png";
  }
  if (lower.includes("cilantro lime rice")) {
    return "/images/products/cilantro-lime-rice.jpg";
  }
  if (lower.includes("camp shower") || lower.includes("solar")) {
    return "/images/products/solar-camp-shower.jpg";
  }
  if (lower.includes("makeup organizer")) {
    return "/images/products/travel-makeup-organizer.jpg";
  }
  if (lower.includes("almond joy")) {
    return "/images/products/almond-joy-bars.jpg";
  }
  if (lower.includes("italian sausage")) {
    return "/images/products/italian-sausage.jpg";
  }
  if (lower.includes("wallpaper")) {
    return "/images/products/self-adhesive-wallpaper.jpg";
  }
  if (lower.includes("walnut")) {
    return "/images/products/walnut-halves.jpg";
  }
  if (lower.includes("sun protection")) {
    return "/images/products/sun-protection-clothing.jpg";
  }
  if (lower.includes("food journal")) {
    return "/images/products/food-journal.jpg";
  }
  if (lower.includes("puzzle")) {
    return "/images/products/puzzle-game-set.jpg";
  }
  if (lower.includes("teriyaki")) {
    return "/images/products/teriyaki-chicken-bowl.jpg";
  }
  if (lower.includes("art set")) {
    return "/images/products/art-set.jpg";
  }
  if (lower.includes("salt") && lower.includes("pepper")) {
    return "/images/products/salt-pepper.jpg";
  }
  if (lower.includes("tripod")) {
    return "/images/products/camera-tripod.jpg";
  }
  if (lower.includes("caesar")) {
    return "/images/products/vegan-caesar.jpg";
  }
  if (lower.includes("pineapple") || lower.includes("pinapple") || lower.includes("yogurt")) {
    return "/images/products/pineapple-yogurt.jpg";
  }
  if (lower.includes("lounger") || lower.includes("pool")) {
    return "/images/products/pool-lounger.jpg";
  }
  if (lower.includes("puffer") || lower.includes("winter coat")) {
    return "/images/products/puffer-coat.jpg";
  }
  if (lower.includes("slim fit") || lower.includes("tshirt") || lower.includes("t-shirt")) {
    return "/images/products/slim-fit-tshirt.jpg";
  }
  if (lower.includes("breadstick")) {
    return "/images/products/italian-breadsticks.jpg";
  }
  if (lower.includes("honey garlic")) {
    return "/images/products/honey-garlic-chicken.jpg";
  }
  if (lower.includes("granola") || lower.includes("cranberry")) {
    return "/images/products/cranberry-granola.jpg";
  }
  if (lower.includes("spaghetti squash") || lower.includes("speghetti squash")) {
    return "/images/products/spaghetti-squash.jpg";
  }
  if (lower.includes("raspberry") || lower.includes("raspbery")) {
    return "/images/products/raspberry-yogurt.jpg";
  }
  if (lower.includes("chickpea")) {
    return "/images/products/chickpea-salad.png";
  }
  if (lower.includes("pancake")) {
    return "/images/products/pumpkin-pancake.jpg";
  }
  if (lower.includes("biscuit")) {
    return "/images/products/gluten-free-biscuits.jpg";
  }
  if (lower.includes("black dress")) {
    return "/images/products/classic-black-dress.jpg";
  }
  if (lower.includes("stir fry")) {
    return "/images/products/electric-stir-fry.jpg";
  }
  if (lower.includes("massage gun")) {
    return "/images/products/massage-gun.png";
  }
  if (lower.includes("wax warmer")) {
    return "/images/products/wax-warmer.jpg";
  }
  if (lower.includes("broccoli")) {
    return "/images/products/frozen-broccoli.jpg";
  }
  const keywords = lower
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(",");
  return `https://loremflickr.com/400/400/${encodeURIComponent(keywords || "product")}`;
}

export async function seedDatabase() {
  await connectDB();

  const filePath = path.join(process.cwd(), "backend", "products.json");
  if (fs.existsSync(filePath)) {
    const raw = JSON.parse(fs.readFileSync(filePath, "utf-8")) as RawProduct[];
    const existingCount = await Product.countDocuments();

    if (existingCount === 0) {
      const sample = raw.slice(0, 100).map((p, idx) => ({
        name: p.name,
        slug: p.slug || `product-${idx + 1}`,
        description: p.description || "Quality product.",
        price: typeof p.price === "number" && p.price > 0 ? p.price : 499 + (idx % 20) * 100,
        stock: typeof p.stock === "number" ? p.stock : 25,
        category: p.category || "General",
        subcategory: p.subcategory,
        brand: p.brand || "Generic",
        image: getImageForTitle(p.name),
        rating: typeof p.rating === "number" ? Math.min(5, Math.max(0, p.rating)) : 4.2,
        numReviews: typeof p.reviewCount === "number" ? p.reviewCount : 0,
        isFeatured: Boolean(p.isFeatured) || idx < 8,
        isActive: p.isActive !== false,
      }));

      await Product.insertMany(sample, { ordered: false }).catch(() => {});
      console.log(`Seeded ${sample.length} products.`);
    } else {
      const allProducts = await Product.find({}, { _id: 1, name: 1 }).lean();
      for (const prod of allProducts) {
        const lower = prod.name.toLowerCase();
        const updateFields: Record<string, string> = {
          image: getImageForTitle(prod.name),
        };
        if (lower.includes("massage gun") || lower.includes("tripod")) {
          updateFields.category = "Electronics";
        }
        await Product.updateOne(
          { _id: prod._id },
          { $set: updateFields }
        );
      }
      console.log(`Updated images for ${allProducts.length} products based on their titles.`);
    }
  }

  // Ensure a default admin user exists for testing
  const adminEmail = "admin@ecommerce.local";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("Admin@123", 10);
    await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    });
    console.log("Seeded default admin: admin@ecommerce.local / Admin@123");
  }
}

if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log("Seeding complete.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed error:", err);
      process.exit(1);
    });
}
