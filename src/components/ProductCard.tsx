"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistStore } from "@/store/wishlist.store";

export interface ProductCardData {
  _id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  image: string;
  brand: string;
  category: string;
  rating: number;
  numReviews: number;
}

export default function ProductCard({ product }: { product: ProductCardData }) {
  const { addItem } = useCartActions();
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isWishlisted = useWishlistStore((s) =>
    s.items.some((i) => i.productId === product._id)
  );

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
      <div className="relative overflow-hidden bg-slate-100">
        <Link href={`/products/${product.slug || product._id}`}>
          <img
            src={product.image}
            alt={product.name}
            className="h-56 w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        {product.stock <= 0 && (
          <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
            Out of Stock
          </span>
        )}
        <button
          onClick={() =>
            toggleWishlist({
              productId: product._id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              image: product.image,
            })
          }
          aria-label="Toggle wishlist"
          className="absolute top-3 right-3 rounded-full bg-white/95 p-2 shadow-sm hover:scale-110"
        >
          <Heart
            className={`h-4 w-4 ${
              isWishlisted ? "fill-rose-500 text-rose-500" : "text-slate-600"
            }`}
          />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            {product.brand} • {product.category}
          </p>
          <Link
            href={`/products/${product.slug || product._id}`}
            className="mt-1 font-semibold text-slate-900 hover:underline line-clamp-1 block"
          >
            {product.name}
          </Link>
          <div className="mt-1.5 flex items-center gap-1 text-xs text-slate-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-medium text-slate-800">{product.rating.toFixed(1)}</span>
            <span className="text-slate-400">({product.numReviews})</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <span className="text-lg font-bold text-slate-900">₹{product.price}</span>
          <button
            disabled={product.stock <= 0}
            onClick={() =>
              addItem({
                productId: product._id,
                name: product.name,
                slug: product.slug,
                price: product.price,
                image: product.image,
                stock: product.stock,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:bg-slate-300"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {product.stock > 0 ? "Add" : "Sold Out"}
          </button>
        </div>
      </div>
    </div>
  );
}
