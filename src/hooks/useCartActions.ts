"use client";

import { useSession } from "next-auth/react";
import { useCartStore, CartItem } from "@/store/cart.store";

export function useCartActions() {
  const { status } = useSession();
  const addItemStore = useCartStore((s) => s.addItem);
  const removeItemStore = useCartStore((s) => s.removeItem);
  const updateQuantityStore = useCartStore((s) => s.updateQuantity);
  const clearCartStore = useCartStore((s) => s.clearCart);

  const syncToDb = async () => {
    if (status !== "authenticated") return;
    const currentItems = useCartStore.getState().items;
    await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: currentItems.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        })),
      }),
    }).catch(() => {});
  };

  const addItem = async (
    item: Omit<CartItem, "quantity"> & { quantity?: number }
  ) => {
    addItemStore(item);
    await syncToDb();
  };

  const removeItem = async (productId: string, variant?: string) => {
    removeItemStore(productId, variant);
    await syncToDb();
  };

  const updateQuantity = async (
    productId: string,
    quantity: number,
    variant?: string
  ) => {
    updateQuantityStore(productId, quantity, variant);
    await syncToDb();
  };

  const clearCart = async () => {
    clearCartStore();
    if (status === "authenticated") {
      await fetch("/api/cart", { method: "DELETE" }).catch(() => {});
    }
  };

  return { addItem, removeItem, updateQuantity, clearCart };
}
