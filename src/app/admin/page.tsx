import Link from "next/link";
import { getAdminDashboardStats } from "@/services/stats.service";

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orders.total },
    { label: "Pending Orders", value: stats.orders.pending },
    { label: "Confirmed & Shipped", value: stats.orders.confirmedAndShipped },
    { label: "Delivered Orders", value: stats.orders.delivered },
    { label: "Cancelled & Rejected", value: stats.orders.cancelledAndRejected },
    { label: "Pending Returns", value: stats.orders.pendingReturns },
    { label: "Total Products", value: stats.products.total },
    { label: "Total Customers", value: stats.totalCustomers },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week's Revenue", value: stats.revenue.thisWeek },
    { label: "Last Week's Revenue", value: stats.revenue.lastWeek },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-3">
          Revenue Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {revenueCards.map((c) => (
            <div
              key={c.label}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <p className="text-xs text-gray-500">{c.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">₹{c.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-3">
          Store Metrics
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {orderCards.map((c) => (
            <div
              key={c.label}
              className="rounded-xl border border-gray-200 bg-white p-4"
            >
              <p className="text-xs text-gray-500">{c.label}</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{c.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Low-Stock Products (≤ 5)
          </h2>
          <Link href="/admin/products" className="text-sm text-black hover:underline">
            Manage Products
          </Link>
        </div>
        {stats.products.lowStock.length === 0 ? (
          <p className="text-sm text-gray-500">All products are well-stocked.</p>
        ) : (
          <div className="divide-y divide-gray-200">
            {stats.products.lowStock.map((p) => (
              <div key={String(p._id)} className="py-2.5 flex justify-between text-sm">
                <span className="font-medium text-gray-900">{p.name}</span>
                <span className="text-red-600 font-semibold">{p.stock} left</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
