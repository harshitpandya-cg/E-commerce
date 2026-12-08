"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, Heart, ShoppingBag } from "lucide-react";

const NAV_ITEMS = [
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/cart", label: "Shopping Cart", icon: ShoppingBag },
];

export default function AccountSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full md:w-60 shrink-0">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-1.5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 px-3 pb-2">
          My Account
        </p>
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150 cursor-pointer ${
                isActive
                  ? "bg-slate-900 text-white font-semibold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
