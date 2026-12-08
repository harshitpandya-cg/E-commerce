import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { auth } from "@/auth";
import { getOrderById } from "@/services/order.service";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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

  return (
    <div className="max-w-2xl mx-auto rounded-2xl border border-gray-200 bg-white p-8 text-center space-y-6">
      <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900">Order Placed Successfully!</h1>
        <p className="text-sm text-gray-600">
          Order Number: <strong className="text-gray-900">{order.orderNumber}</strong> • Status:{" "}
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
            {order.status}
          </span>
        </p>
      </div>

      <div className="rounded-xl bg-gray-50 p-4 text-left text-sm space-y-2">
        <p className="font-semibold text-gray-900">
          Total: ₹{order.totalAmount} (Cash on Delivery)
        </p>
        <p className="text-gray-600">
          Delivering to: {order.shippingAddress.fullName}, {order.shippingAddress.address},{" "}
          {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
          {order.shippingAddress.pincode}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href={`/account/orders/${order._id}`}
          className="rounded-xl bg-black px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
