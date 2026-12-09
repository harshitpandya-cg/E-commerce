import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getFeaturedProducts,
  getNewArrivals,
  getCategoriesAndBrands,
} from "@/services/product.service";
import ProductCard from "@/components/ProductCard";

export const revalidate = 60;

export default async function Home() {
  const [featured, newArrivals, { categories }] = await Promise.all([
    getFeaturedProducts(4),
    getNewArrivals(8),
    getCategoriesAndBrands(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-16">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-zinc-900 text-white px-6 py-14 md:px-12 md:py-16 shadow-xl text-center">
        <div className="relative z-10 max-w-2xl mx-auto space-y-5 flex flex-col items-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
            {process.env.NEXT_PUBLIC_STORE_NAME || "VENTRO"}
          </h1>
          <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-xl">
            Discover thoughtfully curated electronics, everyday fashion, kitchenware, and home
            essentials—backed by real-time order tracking, verified customer reviews, 7-day easy
            returns, and fast Cash on Delivery across India.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-100"
            >
              Shop Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Browse Categories
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-5">
            Shop by Category
          </h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/products?category=${encodeURIComponent(cat)}`}
                className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-xs hover:border-slate-900 hover:bg-slate-900 hover:text-white"
              >
                {cat}
              </Link>
            ))}
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Featured Products
            </h2>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-slate-900"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((p) => (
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
        </section>
      )}

      {newArrivals.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              New Arrivals
            </h2>
            <Link
              href="/products?sort=newest"
              className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-slate-900"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((p) => (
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
        </section>
      )}
    </div>
  );
}
