import Link from "next/link";
import { getCategoriesAndBrands } from "@/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const { categories } = await getCategoriesAndBrands();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">All Categories</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/categories/${encodeURIComponent(cat)}`}
            className="rounded-xl border border-gray-200 bg-white p-6 text-center font-semibold text-gray-900 hover:border-black hover:shadow-sm transition"
          >
            {cat}
          </Link>
        ))}
      </div>
    </div>
  );
}
