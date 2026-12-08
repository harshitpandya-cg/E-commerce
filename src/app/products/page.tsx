import Link from "next/link";
import { getProducts, getCategoriesAndBrands } from "@/services/product.service";
import ProductCard from "@/components/ProductCard";

export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const minPrice = params.minPrice ? Number(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;
  const sort =
    (params.sort as "newest" | "price_asc" | "price_desc" | "rating") ||
    "newest";

  const [{ products, total, totalPages }, { categories, brands }] =
    await Promise.all([
      getProducts({
        search: params.search,
        category: params.category,
        brand: params.brand,
        minPrice,
        maxPrice,
        sort,
        page,
        limit: 12,
      }),
      getCategoriesAndBrands(),
    ]);

  return (
    <div className="space-y-6">
      <form className="rounded-xl border border-gray-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <input
          type="text"
          name="search"
          defaultValue={params.search || ""}
          placeholder="Search products..."
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm lg:col-span-2"
        />
        <select
          name="category"
          defaultValue={params.category || ""}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          name="brand"
          defaultValue={params.brand || ""}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <select
          name="sort"
          defaultValue={sort}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
        <button
          type="submit"
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Apply
        </button>
      </form>

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>Showing {products.length} of {total} products</span>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <p className="text-gray-600 mb-3">No products match your filters.</p>
          <Link href="/products" className="text-sm font-medium text-black hover:underline">
            Clear all filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <ProductCard
              key={String(p._id)}
              product={{
                _id: String(p._id),
                name: p.name,
                slug: p.slug,
                price: p.price,
                stock: p.stock,
                image: p.image,
                brand: p.brand,
                category: p.category,
                rating: p.rating,
                numReviews: p.numReviews,
              }}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
            <Link
              key={pNum}
              href={`/products?${new URLSearchParams({
                ...(params.search ? { search: params.search } : {}),
                ...(params.category ? { category: params.category } : {}),
                ...(params.brand ? { brand: params.brand } : {}),
                ...(params.sort ? { sort: params.sort } : {}),
                page: String(pNum),
              }).toString()}`}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium ${
                pNum === page
                  ? "bg-black text-white"
                  : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              {pNum}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
