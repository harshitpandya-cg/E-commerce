import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getOrderById } from "@/services/order.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const role = (session.user as { role?: string }).role;
  const orderUserId =
    typeof order.user === "object" && order.user !== null && "_id" in order.user
      ? String((order.user as { _id: unknown })._id)
      : String(order.user);

  if (role !== "ADMIN" && orderUserId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ order });
}
