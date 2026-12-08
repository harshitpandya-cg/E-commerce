import { notFound } from "next/navigation";
import { getProductByIdOrSlug } from "@/services/product.service";
import AdminProductEditForm from "@/components/AdminProductEditForm";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id);
  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
      <AdminProductEditForm
        productId={String(product._id)}
        initialData={{
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          stock: product.stock,
          category: product.category,
          subcategory: product.subcategory || "",
          brand: product.brand,
          image: product.image,
          isFeatured: product.isFeatured,
          isActive: product.isActive,
        }}
      />
    </div>
  );
}
