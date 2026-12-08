"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { checkoutSchema } from "@/lib/validations";
import { useCartStore } from "@/store/cart.store";
import { placeOrderAction } from "@/actions/order.actions";

type CheckoutValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
  });

  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const shippingFee = subtotal >= 999 || subtotal === 0 ? 0 : 49;
  const total = subtotal + shippingFee;

  const onSubmit = async (data: CheckoutValues) => {
    setServerError(null);
    const res = await placeOrderAction(data);
    if (!res.success) {
      setServerError(res.error || "Unable to place order.");
      return;
    }

    clearCart();
    router.push(`/account/orders/${res.orderId}?success=1`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>

      {serverError && (
        <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-2 space-y-4 rounded-xl border border-gray-200 bg-white p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Shipping Address
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                id="fullName"
                {...register("fullName")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                id="phone"
                {...register("phone")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <input
              id="address"
              {...register("address")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
            {errors.address && (
              <p className="mt-1 text-xs text-red-600">{errors.address.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                City
              </label>
              <input
                id="city"
                {...register("city")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              {errors.city && (
                <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                State
              </label>
              <input
                id="state"
                {...register("state")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              {errors.state && (
                <p className="mt-1 text-xs text-red-600">{errors.state.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="pincode" className="block text-sm font-medium text-gray-700 mb-1">
                Pincode
              </label>
              <input
                id="pincode"
                {...register("pincode")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              {errors.pincode && (
                <p className="mt-1 text-xs text-red-600">{errors.pincode.message}</p>
              )}
            </div>
          </div>

          <div className="rounded-lg bg-gray-50 border border-gray-200 p-4 mt-4">
            <p className="text-sm font-medium text-gray-900">
              Payment Method: Cash on Delivery (COD)
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Pay with cash when your order is delivered.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || items.length === 0}
            className="w-full rounded-lg bg-black py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {isSubmitting ? "Placing Order..." : `Place Order (₹${total})`}
          </button>
        </form>

        <div className="rounded-xl border border-gray-200 bg-white p-6 h-fit">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Order Summary ({items.length})
          </h2>
          <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant || "default"}`}
                className="flex justify-between text-sm"
              >
                <span className="text-gray-700 truncate pr-2">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-medium">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-200 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? "Free" : `₹${shippingFee}`}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-gray-900 pt-2 border-t">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
