"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  stock: number;
  variant?: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setItems: (items: CartItem[]) => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variant?: string) => void;
  updateQuantity: (productId: string, quantity: number, variant?: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),
      setItems: (items) => set({ items }),
      addItem: (newItem) => {
        const qtyToAdd = newItem.quantity ?? 1;
        const current = get().items;
        const idx = current.findIndex(
          (i) =>
            i.productId === newItem.productId &&
            (i.variant || "") === (newItem.variant || "")
        );

        if (idx >= 0) {
          const updated = [...current];
          const nextQty = Math.min(
            updated[idx].quantity + qtyToAdd,
            newItem.stock
          );
          updated[idx] = { ...updated[idx], quantity: nextQty, stock: newItem.stock };
          set({ items: updated });
        } else {
          const clampedQty = Math.min(Math.max(1, qtyToAdd), newItem.stock);
          if (clampedQty > 0) {
            set({ items: [...current, { ...newItem, quantity: clampedQty }] });
          }
        }
      },
      removeItem: (productId, variant) => {
        set({
          items: get().items.filter(
            (i) =>
              !(
                i.productId === productId &&
                (i.variant || "") === (variant || "")
              )
          ),
        });
      },
      updateQuantity: (productId, quantity, variant) => {
        if (quantity <= 0) {
          get().removeItem(productId, variant);
          return;
        }
        set({
          items: get().items.map((i) => {
            if (
              i.productId === productId &&
              (i.variant || "") === (variant || "")
            ) {
              return { ...i, quantity: Math.min(quantity, i.stock) };
            }
            return i;
          }),
        });
      },
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "ecommerce-cart",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
