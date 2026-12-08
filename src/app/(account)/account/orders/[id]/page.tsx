import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getOrderById } from "@/services/order.service";
import OrderStatusActions from "@/components/OrderStatusActions";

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

  // Ensure user owns this order
  const orderUserId =
    typeof order.user === "object" && order.user !== null && "_id" in order.user
      ? String((order.user as { _id: unknown })._id)
      : String(order.user);

  if (orderUserId !== session?.user?.id) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {success && (
        <div className="rounded-xl bg-green-50 border border-green-200 p-4 text-sm text-green-800">
          Order placed successfully! Your order number is{" "}
          <strong>{order.orderNumber}</strong>.
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{order.orderNumber}</h1>
            <p className="text-sm text-gray-500">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-800">
            {order.status}
          </span>
        </div>

        <OrderStatusActions
          orderId={String(order._id)}
          currentStatus={order.status}
          role="USER"
          deliveredAt={order.deliveredAt ? new Date(order.deliveredAt).toISOString() : null}
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Items</h2>
        <div className="divide-y divide-gray-200">
          {order.items.map((item, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-14 w-14 rounded-lg object-cover bg-gray-100"
                />
                <div>
                  <p className="font-medium text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500">
                    Qty: {item.quantity} {item.variant ? `• ${item.variant}` : ""}
                  </p>
                </div>
              </div>
              <p className="font-semibold text-gray-900">
                ₹{item.price * item.quantity}
              </p>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-200 pt-4 mt-4 space-y-1 text-sm text-right">
          <p className="text-gray-600">Subtotal: ₹{order.subtotal}</p>
          <p className="text-gray-600">
            Shipping: {order.shippingFee === 0 ? "Free" : `₹${order.shippingFee}`}
          </p>
          <p className="text-base font-bold text-gray-900">
            Total: ₹{order.totalAmount} (Cash on Delivery)
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Status History</h2>
        <div className="space-y-2">
          {order.statusHistory.map((entry, idx) => (
            <div key={idx} className="text-sm flex justify-between text-gray-700">
              <span>
                <strong>{entry.status}</strong> ({entry.role})
                {entry.reason ? ` — ${entry.reason}` : ""}
              </span>
              <span className="text-gray-500">
                {new Date(entry.changedAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
