import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getAdminDashboardStats } from "@/services/stats.service";

export async function GET() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const stats = await getAdminDashboardStats();
  return NextResponse.json(stats);
}
