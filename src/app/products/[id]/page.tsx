import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { auth } from "@/auth";
import {
  getProductByIdOrSlug,
  getRelatedProducts,
} from "@/services/product.service";
import {
  getProductReviews,
  canUserReviewProduct,
} from "@/services/review.service";
import ProductDetailClient from "@/components/ProductDetailClient";
import ProductReviews from "@/components/ProductReviews";
import ProductCard from "@/components/ProductCard";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id);

  if (!product || !product.isActive) {
    notFound();
  }

  const productId = String(product._id);
  const session = await auth();
  const userId = session?.user?.id;

  const [related, reviews, canReview] = await Promise.all([
    getRelatedProducts(productId, product.category, 4),
    getProductReviews(productId),
    userId ? canUserReviewProduct(userId, productId) : Promise.resolve(false),
  ]);

  const serializedReviews = reviews.map((r) => ({
    _id: String(r._id),
    user: {
      _id: String((r.user as { _id?: unknown })?._id || r.user),
      name: (r.user as { name?: string })?.name || "Customer",
    },
    rating: r.rating,
    comment: r.comment,
    createdAt: new Date(r.createdAt).toISOString(),
  }));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-96 object-cover bg-gray-100"
          />
        </div>

        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            {product.brand} • {product.category}
          </p>
          <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold">{product.rating.toFixed(1)}</span>
            <span>({product.numReviews} reviews)</span>
          </div>

          <p className="text-2xl font-bold text-gray-900">₹{product.price}</p>

          <p className="text-sm text-gray-600 leading-relaxed">
            {product.description}
          </p>

          <p className="text-sm font-medium">
            Availability:{" "}
            {product.stock > 0 ? (
              <span className="text-green-600">In Stock ({product.stock} left)</span>
            ) : (
              <span className="text-red-600">Out of Stock</span>
            )}
          </p>

          <ProductDetailClient
            product={{
              _id: productId,
              name: product.name,
              slug: product.slug,
              price: product.price,
              stock: product.stock,
              image: product.image,
              variants: product.variants,
            }}
          />
        </div>
      </div>

      {/* Detailed Product Information & Specifications */}
      <section className="mt-12 border-t border-slate-200 pt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              Product Overview
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {product.detailedDescription ||
                `${product.description} Crafted by ${product.brand} under our ${product.category} collection, this item is designed for everyday reliability and quality.`}
            </p>
          </div>

          {product.keyFeatures && product.keyFeatures.length > 0 && (
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Key Features
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
                {product.keyFeatures.map((feat, idx) => (
                  <li key={idx}>{feat}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 h-fit">
          <h3 className="text-base font-bold text-slate-900 mb-4">
            Specifications
          </h3>
          <dl className="divide-y divide-slate-100 text-sm">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500">Brand</dt>
              <dd className="font-medium text-slate-900">{product.brand}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500">Category</dt>
              <dd className="font-medium text-slate-900">{product.category}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500">Availability</dt>
              <dd className="font-medium text-slate-900">
                {product.stock > 0 ? "In Stock" : "Out of Stock"}
              </dd>
            </div>
            {product.specifications?.map((spec, idx) => (
              <div key={idx} className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">{spec.label}</dt>
                <dd className="font-medium text-slate-900">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ProductReviews
        productId={productId}
        slug={product.slug}
        reviews={serializedReviews}
        canReview={canReview}
        currentUserId={userId}
      />

      {related.length > 0 && (
        <section className="mt-14 border-t border-gray-200 pt-10">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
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
