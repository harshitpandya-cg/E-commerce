import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";

export async function getAdminDashboardStats() {
  await connectDB();

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  const startOfThisWeek = new Date(startOfToday);
  startOfThisWeek.setDate(startOfThisWeek.getDate() - startOfThisWeek.getDay());

  const startOfLastWeek = new Date(startOfThisWeek);
  startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);

  const [
    orderCountsAgg,
    totalProducts,
    totalCustomers,
    lowStockProducts,
    revenueAgg,
  ] = await Promise.all([
    Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .select("name slug stock price")
      .sort({ stock: 1 })
      .limit(10)
      .lean(),
    RevenueEntry.aggregate([
      {
        $facet: {
          today: [
            { $match: { createdAt: { $gte: startOfToday } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          yesterday: [
            {
              $match: {
                createdAt: { $gte: startOfYesterday, $lt: startOfToday },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisWeek: [
            { $match: { createdAt: { $gte: startOfThisWeek } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          lastWeek: [
            {
              $match: {
                createdAt: { $gte: startOfLastWeek, $lt: startOfThisWeek },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
        },
      },
    ]),
  ]);

  const statusMap: Record<string, number> = {};
  let totalOrders = 0;
  for (const row of orderCountsAgg) {
    statusMap[row._id] = row.count;
    totalOrders += row.count;
  }

  const rev = revenueAgg[0] || {};

  return {
    orders: {
      total: totalOrders,
      pending: statusMap.PENDING || 0,
      confirmedAndShipped: (statusMap.CONFIRMED || 0) + (statusMap.SHIPPED || 0),
      delivered: statusMap.DELIVERED || 0,
      cancelledAndRejected: (statusMap.CANCELLED || 0) + (statusMap.REJECTED || 0),
      pendingReturns: statusMap.RETURN_REQUESTED || 0,
    },
    products: {
      total: totalProducts,
      lowStock: lowStockProducts,
    },
    totalCustomers,
    revenue: {
      today: rev.today?.[0]?.total || 0,
      yesterday: rev.yesterday?.[0]?.total || 0,
      thisWeek: rev.thisWeek?.[0]?.total || 0,
      lastWeek: rev.lastWeek?.[0]?.total || 0,
    },
  };
}
