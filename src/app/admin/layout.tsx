import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, Package, ShoppingCart, ArrowLeft } from "lucide-react";
import { auth } from "@/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;

  if (!session?.user || role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-100/70">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <aside className="w-full md:w-60 shrink-0">
            <div className="rounded-2xl bg-slate-900 text-white p-4 shadow-sm space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3 pb-2">
                VENTRO Admin
              </p>
              <Link
                href="/admin"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                href="/admin/orders"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white"
              >
                <ShoppingCart className="h-4 w-4" />
                Orders
              </Link>
              <Link
                href="/admin/products"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white"
              >
                <Package className="h-4 w-4" />
                Products
              </Link>
              <div className="border-t border-white/10 pt-2 mt-2">
                <Link
                  href="/"
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Storefront
                </Link>
              </div>
            </div>
          </aside>
          <div className="flex-1 min-w-0 w-full">{children}</div>
        </div>
      </div>
    </div>
  );
}
