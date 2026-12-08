import { notFound } from "next/navigation";
import { getOrderById } from "@/services/order.service";
import OrderStatusActions from "@/components/OrderStatusActions";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const customer = order.user as unknown as { name?: string; email?: string };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{order.orderNumber}</h1>
            <p className="text-sm text-gray-500">
              Customer: {customer?.name} ({customer?.email})
            </p>
          </div>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold">
            {order.status}
          </span>
        </div>

        <OrderStatusActions
          orderId={String(order._id)}
          currentStatus={order.status}
          role="ADMIN"
          deliveredAt={order.deliveredAt ? new Date(order.deliveredAt).toISOString() : null}
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Shipping Address</h2>
        <p className="text-sm text-gray-700">
          {order.shippingAddress.fullName} • {order.shippingAddress.phone}
        </p>
        <p className="text-sm text-gray-600">
          {order.shippingAddress.address}, {order.shippingAddress.city},{" "}
          {order.shippingAddress.state} - {order.shippingAddress.pincode}
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Status Timeline</h2>
        <div className="space-y-2 text-sm">
          {order.statusHistory.map((h, idx) => (
            <div key={idx} className="flex justify-between text-gray-700">
              <span>
                <strong>{h.status}</strong> ({h.role})
                {h.reason ? ` — ${h.reason}` : ""}
              </span>
              <span className="text-gray-500">
                {new Date(h.changedAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
