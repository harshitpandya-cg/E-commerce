"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cart.store";

export default function CartSyncProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const items = useCartStore((s) => s.items);
  const setItems = useCartStore((s) => s.setItems);
  const clearCart = useCartStore((s) => s.clearCart);
  const prevStatus = useRef<string>(status);
  const syncedOnLogin = useRef<boolean>(false);

  // Sync guest cart with MongoDB on login, and clear local cart on logout
  useEffect(() => {
    if (!hasHydrated) return;

    if (status === "authenticated" && !syncedOnLogin.current) {
      syncedOnLogin.current = true;
      const guestItems = items.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      }));

      fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: guestItems }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.items) {
            setItems(data.items);
          }
        })
        .catch(() => {});
    }

    if (prevStatus.current === "authenticated" && status === "unauthenticated") {
      syncedOnLogin.current = false;
      clearCart();
    }

    prevStatus.current = status;
  }, [status, hasHydrated, items, setItems, clearCart]);

  return <>{children}</>;
}
