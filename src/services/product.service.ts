import { connectDB } from "@/lib/db";
import { Product, IProduct } from "@/models/Product";
import { Order } from "@/models/Order";

export interface ProductQueryOptions {
  search?: string;
  category?: string;
  subcategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "rating";
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export interface PaginatedProducts {
  products: IProduct[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function getProducts(
  options: ProductQueryOptions = {}
): Promise<PaginatedProducts> {
  await connectDB();

  const {
    search,
    category,
    subcategory,
    brand,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 12,
    includeInactive = false,
  } = options;

  const filter: Record<string, unknown> = {};
  if (!includeInactive) {
    filter.isActive = true;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
    ];
  }

  if (category) {
    filter.category = new RegExp(`^${category}$`, "i");
  }
  if (subcategory) {
    filter.subcategory = new RegExp(`^${subcategory}$`, "i");
  }
  if (brand) {
    filter.brand = new RegExp(`^${brand}$`, "i");
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined) priceFilter.$lte = maxPrice;
    filter.price = priceFilter;
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1, numReviews: -1 },
  };

  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sort] || sortMap.newest)
      .skip(skip)
      .limit(safeLimit)
      .lean<IProduct[]>(),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit),
  };
}

export async function getFeaturedProducts(limit = 8): Promise<IProduct[]> {
  await connectDB();
  return Product.find({ isActive: true, isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean<IProduct[]>();
}

export async function getNewArrivals(limit = 8): Promise<IProduct[]> {
  await connectDB();
  return Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean<IProduct[]>();
}

export async function getProductByIdOrSlug(idOrSlug: string): Promise<IProduct | null> {
  await connectDB();
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
  if (isObjectId) {
    return Product.findById(idOrSlug).lean<IProduct | null>();
  }
  return Product.findOne({ slug: idOrSlug.toLowerCase() }).lean<IProduct | null>();
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<IProduct[]> {
  await connectDB();
  return Product.find({
    _id: { $ne: productId },
    category,
    isActive: true,
  })
    .limit(limit)
    .lean<IProduct[]>();
}

export async function getCategoriesAndBrands(): Promise<{
  categories: string[];
  brands: string[];
}> {
  await connectDB();
  const [categories, brands] = await Promise.all([
    Product.distinct("category", { isActive: true }),
    Product.distinct("brand", { isActive: true }),
  ]);
  return {
    categories: (categories as string[]).sort(),
    brands: (brands as string[]).sort(),
  };
}

export async function createProduct(data: Partial<IProduct>): Promise<IProduct> {
  await connectDB();
  const product = await Product.create(data);
  return product.toObject();
}

export async function updateProduct(
  id: string,
  data: Partial<IProduct>
): Promise<IProduct | null> {
  await connectDB();
  return Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean<IProduct | null>();
}

export async function deleteProduct(id: string): Promise<{ deleted: boolean; softDeleted: boolean }> {
  await connectDB();
  const hasOrders = await Order.exists({ "items.product": id });
  if (hasOrders) {
    await Product.findByIdAndUpdate(id, { isActive: false });
    return { deleted: false, softDeleted: true };
  }
  await Product.findByIdAndDelete(id);
  return { deleted: true, softDeleted: false };
}
