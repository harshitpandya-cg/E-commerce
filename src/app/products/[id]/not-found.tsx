import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Product Not Found</h1>
      <p className="text-gray-600">
        This product may have been removed or is no longer available.
      </p>
      <Link
        href="/products"
        className="inline-block rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white"
      >
        Browse All Products
      </Link>
    </div>
  );
}
