import { getProducts } from "@/services/product.service";
import ProductCard from "@/components/ProductCard";

export const revalidate = 60;

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ category: string[] }>;
}) {
  const { category } = await params;
  const catName = decodeURIComponent(category[0] || "");
  const subCatName = category[1] ? decodeURIComponent(category[1]) : undefined;

  const { products } = await getProducts({
    category: catName,
    subcategory: subCatName,
    limit: 24,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 capitalize">
        {catName} {subCatName ? ` / ${subCatName}` : ""}
      </h1>

      {products.length === 0 ? (
        <p className="text-gray-600">No products found in this category.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
    </div>
  );
}
