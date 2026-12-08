"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { ShoppingCart, Heart, User, ShieldCheck, LogOut, Menu, X } from "lucide-react";
import { useCartStore } from "@/store/cart.store";
import { useWishlistStore } from "@/store/wishlist.store";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Products" },
    { href: "/categories", label: "Categories" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];
  const cartItems = useCartStore((s) => s.items);
  const cartHydrated = useCartStore((s) => s.hasHydrated);
  const wishlistItems = useWishlistStore((s) => s.items);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);

  const cartCount = cartHydrated
    ? cartItems.reduce((acc, i) => acc + i.quantity, 0)
    : 0;
  const wishlistCount = wishlistHydrated ? wishlistItems.length : 0;
  const role = (session?.user as { role?: string } | undefined)?.role;

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <nav className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-gray-900">
          <img
            src="/images/logo.png"
            alt="VENTRO"
            className="h-9 w-9 rounded-lg object-cover"
          />
          <span>VENTRO</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm">
          {navLinks.map(({ href, label }) => {
            const isActive =
              href === "/"
                ? pathname === "/"
                : pathname.startsWith(href) ||
                  (href === "/contact" && pathname.startsWith("/contacts"));
            return (
              <Link
                key={href}
                href={href}
                className={`py-1 transition-colors duration-150 ${
                  isActive
                    ? "font-semibold text-slate-900 border-b-2 border-slate-900"
                    : "font-normal text-slate-600 hover:text-slate-900"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/wishlist"
            className="relative p-2 text-gray-700 hover:text-black"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="relative p-2 text-gray-700 hover:text-black"
            aria-label="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 rounded-full bg-black px-1.5 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {session?.user ? (
            <div className="flex items-center gap-2">
              {role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-200"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <Link
                href="/account/orders"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                title={session.user.email || "Profile"}
              >
                <User className="h-3.5 w-3.5 text-slate-600" />
                <span className="max-w-[110px] truncate">
                  {session.user.name || session.user.email || "Account"}
                </span>
              </Link>
              <button
                onClick={() => {
                  if (window.confirm("Are you sure you want to sign out?")) {
                    signOut({ callbackUrl: "/" });
                  }
                }}
                className="p-2 text-gray-600 hover:text-red-600"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-black px-4 py-2 text-xs font-medium text-white hover:bg-gray-800"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="md:hidden p-2 text-slate-700 hover:text-slate-900"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navLinks.map(({ href, label }) => {
            const isActive =
              href === "/"
                ? pathname === "/"
                : pathname.startsWith(href) ||
                  (href === "/contact" && pathname.startsWith("/contacts"));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block rounded-lg px-3 py-2 text-sm ${
                  isActive
                    ? "bg-slate-900 text-white font-semibold"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
