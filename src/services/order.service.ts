import { connectDB } from "@/lib/db";
import { Cart } from "@/models/Cart";
import { Order, IOrder, IShippingAddress } from "@/models/Order";
import { Product, IProduct } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import {
  OrderStatus,
  isValidTransition,
  ADMIN_ONLY_TARGET_STATUSES,
  USER_ALLOWED_TARGET_STATUSES,
  REASON_REQUIRED_STATUSES,
  STOCK_RESTORE_STATUSES,
  isReturnWindowValid,
} from "@/lib/order-workflow";
import { Types } from "mongoose";

function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${ts}-${rand}`;
}

export async function createOrderFromCart(
  userId: string,
  shippingAddress: IShippingAddress
): Promise<IOrder> {
  await connectDB();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const orderItems: IOrder["items"] = [];
  let subtotal = 0;
  const decremented: Array<{ productId: Types.ObjectId; quantity: number }> = [];

  try {
    for (const item of cart.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      ).lean<IProduct | null>();

      if (!updatedProduct) {
        throw new Error("One or more items in your cart are out of stock or unavailable.");
      }

      decremented.push({ productId: item.product, quantity: item.quantity });

      const linePrice = updatedProduct.price;
      subtotal += linePrice * item.quantity;
      orderItems.push({
        product: updatedProduct._id as Types.ObjectId,
        name: updatedProduct.name,
        image: updatedProduct.image,
        price: linePrice,
        variant: item.variant,
        quantity: item.quantity,
      });
    }

    const shippingFee = subtotal >= 999 ? 0 : 49;
    const totalAmount = subtotal + shippingFee;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: new Types.ObjectId(userId),
      items: orderItems,
      shippingAddress,
      paymentMethod: "COD",
      subtotal,
      shippingFee,
      totalAmount,
      status: "PENDING",
      estimatedDeliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      statusHistory: [
        {
          status: "PENDING",
          changedBy: new Types.ObjectId(userId),
          role: "USER",
          changedAt: new Date(),
        },
      ],
      stockRestored: false,
    });

    await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });

    return order.toObject();
  } catch (error) {
    // Rollback any stock decrements on failure
    for (const dec of decremented) {
      await Product.findByIdAndUpdate(dec.productId, {
        $inc: { stock: dec.quantity },
      });
    }
    throw error;
  }
}

export async function getUserOrders(userId: string): Promise<IOrder[]> {
  await connectDB();
  return Order.find({ user: userId }).sort({ createdAt: -1 }).lean<IOrder[]>();
}

export async function getOrderById(orderId: string): Promise<IOrder | null> {
  await connectDB();
  if (!Types.ObjectId.isValid(orderId)) return null;
  return Order.findById(orderId).populate("user", "name email").lean<IOrder | null>();
}

export async function getAdminOrders(options: {
  status?: OrderStatus | "ALL";
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectDB();
  const { status = "PENDING", search, page = 1, limit = 15 } = options;

  const filter: Record<string, unknown> = {};
  if (status && status !== "ALL") {
    filter.status = status;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ orderNumber: regex }, { "shippingAddress.fullName": regex }];
  }

  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean<IOrder[]>(),
    Order.countDocuments(filter),
  ]);

  return {
    orders,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit),
  };
}

export async function transitionOrderStatus(params: {
  orderId: string;
  targetStatus: OrderStatus;
  actorId: string;
  actorRole: "USER" | "ADMIN";
  reason?: string;
}): Promise<IOrder> {
  await connectDB();
  const { orderId, targetStatus, actorId, actorRole, reason } = params;

  const order = await Order.findById(orderId);
  if (!order) {
    throw new Error("Order not found.");
  }

  if (actorRole === "USER" && String(order.user) !== actorId) {
    throw new Error("Unauthorized to modify this order.");
  }

  if (actorRole === "ADMIN" && !ADMIN_ONLY_TARGET_STATUSES.includes(targetStatus)) {
    throw new Error("Admins cannot perform this status transition.");
  }

  if (actorRole === "USER" && !USER_ALLOWED_TARGET_STATUSES.includes(targetStatus)) {
    throw new Error("You are not authorized to perform this action.");
  }

  if (!isValidTransition(order.status, targetStatus)) {
    throw new Error(`Invalid status transition from ${order.status} to ${targetStatus}.`);
  }

  if (targetStatus === "RETURN_REQUESTED" && !isReturnWindowValid(order.deliveredAt)) {
    throw new Error("Return window of 7 days has expired.");
  }

  if (REASON_REQUIRED_STATUSES.includes(targetStatus) && (!reason || !reason.trim())) {
    throw new Error("A reason is required for this action.");
  }

  const shouldRestoreStock =
    STOCK_RESTORE_STATUSES.includes(targetStatus) && !order.stockRestored;

  const updateFields: Record<string, unknown> = {
    status: targetStatus,
  };
  if (targetStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }
  if (shouldRestoreStock) {
    updateFields.stockRestored = true;
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: order.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: targetStatus,
          changedBy: new Types.ObjectId(actorId),
          role: actorRole,
          reason: reason?.trim(),
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  ).lean<IOrder | null>();

  if (!updated) {
    throw new Error("Order status was modified concurrently. Please refresh and try again.");
  }

  if (shouldRestoreStock) {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }

  if (targetStatus === "DELIVERED") {
    await RevenueEntry.updateOne(
      { order: order._id, type: "SALE" },
      { $setOnInsert: { order: order._id, type: "SALE", amount: order.totalAmount } },
      { upsert: true }
    );
  } else if (targetStatus === "RETURNED") {
    await RevenueEntry.updateOne(
      { order: order._id, type: "REFUND" },
      { $setOnInsert: { order: order._id, type: "REFUND", amount: -order.totalAmount } },
      { upsert: true }
    );
  }

  return updated;
}
