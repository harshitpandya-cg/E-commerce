"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { checkoutSchema, orderStatusSchema } from "@/lib/validations";
import {
  createOrderFromCart,
  transitionOrderStatus,
} from "@/services/order.service";
import { OrderStatus } from "@/lib/order-workflow";

export async function placeOrderAction(formData: {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Please sign in to place an order." };
  }

  const parsed = checkoutSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the form errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const order = await createOrderFromCart(session.user.id, parsed.data);
    revalidatePath("/account/orders");
    revalidatePath("/products");
    revalidatePath("/admin/orders");
    return { success: true, orderId: String(order._id) };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to place order.",
    };
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  targetStatus: OrderStatus,
  reason?: string
) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = orderStatusSchema.safeParse({ targetStatus, reason });
  if (!parsed.success) {
    return { success: false, error: "Invalid status or reason." };
  }

  const role =
    (session.user as { role?: "USER" | "ADMIN" }).role === "ADMIN"
      ? "ADMIN"
      : "USER";

  try {
    await transitionOrderStatus({
      orderId,
      targetStatus: parsed.data.targetStatus,
      actorId: session.user.id,
      actorRole: role,
      reason: parsed.data.reason,
    });

    revalidatePath(`/account/orders/${orderId}`);
    revalidatePath("/account/orders");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Status update failed.",
    };
  }
}
