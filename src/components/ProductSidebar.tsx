"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, ChevronDown } from "lucide-react";

const CATEGORIES = ["Electronics", "Clothing", "Food", "Toys", "Kitchen"];
const BRANDS = ["Apple", "Samsung", "Sony", "Nike", "Adidas"];

export default function ProductSidebar() {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category")?.toLowerCase() || "";
  const activeBrand = searchParams.get("brand")?.toLowerCase() || "";
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <aside className="w-full md:w-60 lg:w-64 shrink-0">
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        className="md:hidden w-full flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-xs mb-3"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${
            mobileOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`${
          mobileOpen ? "block" : "hidden"
        } md:block rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs space-y-6`}
      >
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3 px-2">
            Categories
          </h3>
          <ul className="space-y-1 text-sm">
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.toLowerCase();
              return (
                <li key={cat}>
                  <Link
                    href={`/products?category=${encodeURIComponent(cat)}`}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 transition-colors duration-150 ${
                      isSelected
                        ? "bg-slate-900 text-white font-semibold"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <span>{cat}</span>
                    {isSelected && (
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3 px-2">
            Popular Brands
          </h4>
          <ul className="space-y-1 text-sm">
            {BRANDS.map((brand) => {
              const isSelected = activeBrand === brand.toLowerCase();
              return (
                <li key={brand}>
                  <Link
                    href={`/products?brand=${encodeURIComponent(brand)}`}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 transition-colors duration-150 ${
                      isSelected
                        ? "bg-slate-900 text-white font-semibold"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <span>{brand}</span>
                    {isSelected && (
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </aside>
  );
}
