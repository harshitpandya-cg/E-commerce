"use client";

import { useState } from "react";
import { Heart, ShoppingCart, Plus, Minus } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistStore } from "@/store/wishlist.store";

interface Variant {
  name: string;
  value: string;
  price?: number;
  stock: number;
}

interface ProductDetailClientProps {
  product: {
    _id: string;
    name: string;
    slug: string;
    price: number;
    stock: number;
    image: string;
    variants?: Variant[];
  };
}

export default function ProductDetailClient({
  product,
}: ProductDetailClientProps) {
  const { addItem } = useCartActions();
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isWishlisted = useWishlistStore((s) =>
    s.items.some((i) => i.productId === product._id)
  );

  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product.variants?.[0] ? `${product.variants[0].name}: ${product.variants[0].value}` : undefined
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAddToCart = async () => {
    await addItem({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.image,
      stock: product.stock,
      variant: selectedVariant,
      quantity,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  return (
    <div className="space-y-5">
      {product.variants && product.variants.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Select Variant</p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v, idx) => {
              const label = `${v.name}: ${v.value}`;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedVariant(label)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    selectedVariant === label
                      ? "border-black bg-black text-white"
                      : "border-gray-300 bg-white text-gray-800"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-gray-700">Quantity:</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="rounded-md border border-gray-300 p-1.5 hover:bg-gray-100"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            disabled={quantity >= product.stock}
            className="rounded-md border border-gray-300 p-1.5 hover:bg-gray-100 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={handleAddToCart}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:bg-gray-300"
        >
          <ShoppingCart className="h-4 w-4" />
          {product.stock <= 0
            ? "Out of Stock"
            : addedFeedback
            ? "Added to Cart!"
            : "Add to Cart"}
        </button>

        <button
          type="button"
          onClick={() =>
            toggleWishlist({
              productId: product._id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              image: product.image,
            })
          }
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          <Heart
            className={`h-4 w-4 ${
              isWishlisted ? "fill-red-500 text-red-500" : "text-gray-600"
            }`}
          />
          {isWishlisted ? "Wishlisted" : "Wishlist"}
        </button>
      </div>
    </div>
  );
}
