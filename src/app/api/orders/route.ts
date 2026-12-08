import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getUserOrders, getAdminOrders } from "@/services/order.service";
import { OrderStatus } from "@/lib/order-workflow";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = (session.user as { role?: string }).role;
  if (role === "ADMIN") {
    const { searchParams } = new URL(req.url);
    const data = await getAdminOrders({
      status: (searchParams.get("status") as OrderStatus | "ALL") || "ALL",
      search: searchParams.get("search") || undefined,
      page: Number(searchParams.get("page")) || 1,
      limit: Number(searchParams.get("limit")) || 20,
    });
    return NextResponse.json(data);
  }

  const orders = await getUserOrders(session.user.id);
  return NextResponse.json({ orders });
}
