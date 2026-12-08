import Link from "next/link";
import { auth } from "@/auth";
import { getUserOrders } from "@/services/order.service";

export default async function UserOrdersPage() {
  const session = await auth();
  const orders = await getUserOrders(session!.user!.id!);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <p className="text-gray-600 mb-4">You haven&apos;t placed any orders yet.</p>
          <Link
            href="/products"
            className="inline-block rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={String(order._id)}
              href={`/account/orders/${order._id}`}
              className="block rounded-xl border border-gray-200 bg-white p-5 hover:border-gray-300 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-semibold text-gray-900">
                  {order.orderNumber}
                </span>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800">
                  {order.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between text-sm text-gray-600">
                <span>
                  {order.items.length} item(s) • Placed on{" "}
                  {new Date(order.createdAt).toLocaleDateString()}
                </span>
                <span className="font-bold text-gray-900">
                  ₹{order.totalAmount}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
