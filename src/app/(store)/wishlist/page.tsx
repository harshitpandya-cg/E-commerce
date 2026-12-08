"use client";

import Link from "next/link";
import { useWishlistStore } from "@/store/wishlist.store";
import { Heart, Trash2 } from "lucide-react";

export default function WishlistPage() {
  const items = useWishlistStore((s) => s.items);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const removeItem = useWishlistStore((s) => s.removeItem);

  if (!hasHydrated) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-gray-500">
        Loading wishlist...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Heart className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h1>
        <p className="text-gray-600 mb-6">
          Save your favorite products to view them later.
        </p>
        <Link
          href="/products"
          className="inline-block rounded-lg bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">My Wishlist</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {items.map((item) => (
          <div
            key={item.productId}
            className="rounded-xl border border-gray-200 bg-white overflow-hidden flex flex-col"
          >
            <Link href={`/products/${item.slug || item.productId}`}>
              <img
                src={item.image}
                alt={item.name}
                className="h-48 w-full object-cover bg-gray-100"
              />
            </Link>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <Link
                  href={`/products/${item.slug || item.productId}`}
                  className="font-semibold text-gray-900 hover:underline line-clamp-1"
                >
                  {item.name}
                </Link>
                <p className="text-sm font-bold text-gray-900 mt-1">₹{item.price}</p>
              </div>
              <button
                onClick={() => removeItem(item.productId)}
                className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-gray-300 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
