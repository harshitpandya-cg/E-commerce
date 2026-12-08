import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getOrderById } from "@/services/order.service";
import OrderStatusActions from "@/components/OrderStatusActions";
import OrderTrackingTimeline from "@/components/OrderTrackingTimeline";
import OrderItemReviewForm from "@/components/OrderItemReviewForm";
import { OrderStatus } from "@/lib/order-workflow";

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-700 border-slate-200",
  REJECTED: "bg-red-100 text-red-800 border-red-200",
  RETURN_REQUESTED: "bg-amber-100 text-amber-800 border-amber-200",
  RETURNED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  RETURN_REJECTED: "bg-red-100 text-red-800 border-red-200",
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string }>;
}) {
  const { id } = await params;
  const { success } = await searchParams;
  const session = await auth();
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const orderUserId =
    typeof order.user === "object" && order.user !== null && "_id" in order.user
      ? String((order.user as { _id: unknown })._id)
      : String(order.user);

  if (orderUserId !== session?.user?.id) {
    notFound();
  }

  const serializedHistory = order.statusHistory.map((h) => ({
    status: h.status,
    role: h.role,
    reason: h.reason,
    changedAt: new Date(h.changedAt).toISOString(),
  }));

  return (
    <div className="space-y-6">
      {success && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800">
          Order placed successfully! Your order number is{" "}
          <strong>{order.orderNumber}</strong>.
        </div>
      )}

      {/* 1. Order Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              {order.orderNumber}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
            {order.estimatedDeliveryDate &&
              order.status !== "DELIVERED" &&
              order.status !== "CANCELLED" &&
              order.status !== "REJECTED" && (
                <p className="text-xs font-medium text-slate-600 mt-1">
                  Estimated Delivery:{" "}
                  {new Date(order.estimatedDeliveryDate).toLocaleDateString()}
                </p>
              )}
          </div>
          <span
            className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${
              STATUS_BADGE_STYLES[order.status]
            }`}
          >
            {order.status.replace("_", " ")}
          </span>
        </div>

        <OrderStatusActions
          orderId={String(order._id)}
          currentStatus={order.status}
          role="USER"
          deliveredAt={order.deliveredAt ? new Date(order.deliveredAt).toISOString() : null}
        />
      </div>

      {/* 2. Order Tracking Timeline */}
      <OrderTrackingTimeline
        status={order.status}
        statusHistory={serializedHistory}
        deliveredAt={order.deliveredAt ? new Date(order.deliveredAt).toISOString() : null}
      />

      {/* 3. Order Items Card & Price Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-4">Order Items</h2>
        <div className="divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-20 w-20 rounded-xl object-cover bg-slate-100 shrink-0 border border-slate-200"
                />
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  {item.variant && (
                    <p className="text-xs text-slate-500">Variant: {item.variant}</p>
                  )}
                  <p className="text-xs text-slate-600">
                    Unit Price: ₹{item.price} × {item.quantity}
                  </p>
                </div>
              </div>
              <p className="text-base font-bold text-slate-900 sm:text-right">
                ₹{item.price * item.quantity}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 pt-4 mt-4 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>₹{order.subtotal}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping Fee</span>
            <span>{order.shippingFee === 0 ? "Free" : `₹${order.shippingFee}`}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Payment Method</span>
            <span>Cash on Delivery (COD)</span>
          </div>
          <div className="border-t border-slate-200 pt-3 mt-2 flex justify-between text-lg font-bold text-slate-900">
            <span>Total</span>
            <span>₹{order.totalAmount}</span>
          </div>
        </div>
      </div>

      {/* 4. Post-Delivery Product Reviews */}
      {order.status !== "CANCELLED" && order.status !== "REJECTED" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Product Reviews</h2>
          {order.status === "DELIVERED" ? (
            <div className="space-y-4">
              {order.items.map((item, idx) => (
                <OrderItemReviewForm
                  key={idx}
                  productId={String(item.product)}
                  productName={item.name}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              You can rate and review these products after your order is delivered.
            </p>
          )}
        </div>
      )}

      {/* 5. Status History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-4">Status History</h2>
        <div className="space-y-4">
          {serializedHistory.map((entry, idx) => (
            <div key={idx} className="flex items-start justify-between gap-4 text-sm border-l-2 border-slate-200 pl-4">
              <div>
                <p className="font-semibold text-slate-900">
                  {entry.status.replace("_", " ")}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    ({entry.role})
                  </span>
                </p>
                {entry.reason && (
                  <p className="text-xs text-slate-600 mt-0.5">{entry.reason}</p>
                )}
              </div>
              <span className="text-xs text-slate-400 shrink-0">
                {new Date(entry.changedAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
