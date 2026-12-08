import { Suspense } from "react";
import ProductSidebar from "@/components/ProductSidebar";

export default function ProductsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 overflow-x-hidden">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          All Products
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Browse our collection by category, brand, or price.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 lg:gap-8 items-start">
        <Suspense
          fallback={
            <div className="w-full md:w-60 lg:w-64 shrink-0 h-80 rounded-2xl border border-[#E5E7EB] bg-white animate-pulse" />
          }
        >
          <ProductSidebar />
        </Suspense>
        <section className="flex-1 min-w-0 w-full">{children}</section>
      </div>
    </div>
  );
}
