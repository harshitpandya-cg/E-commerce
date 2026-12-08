import Link from "next/link";
import AdminProductForm from "@/components/AdminProductForm";

export default function AdminNewProductPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Add New Product</h1>
        <Link
          href="/admin/products"
          className="text-sm font-medium text-gray-600 hover:text-black"
        >
          ← Back to Products
        </Link>
      </div>
      <AdminProductForm />
    </div>
  );
}
