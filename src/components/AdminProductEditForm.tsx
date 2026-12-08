"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { productSchema } from "@/lib/validations";
import { updateProductAction } from "@/actions/product.actions";

type ProductFormValues = z.infer<typeof productSchema>;

export default function AdminProductEditForm({
  productId,
  initialData,
}: {
  productId: string;
  initialData: ProductFormValues;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: initialData,
  });

  const onSubmit = async (data: ProductFormValues) => {
    setServerError(null);
    const res = await updateProductAction(productId, data);
    if (!res.success) {
      setServerError(res.error || "Failed to update product.");
      return;
    }
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-xl border border-gray-200 bg-white p-6 space-y-4"
    >
      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
          <input {...register("name")} className="w-full rounded-lg border px-3 py-2 text-sm" />
          {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Slug</label>
          <input {...register("slug")} className="w-full rounded-lg border px-3 py-2 text-sm" />
          {errors.slug && <p className="text-xs text-red-600 mt-1">{errors.slug.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Price (₹)</label>
          <input type="number" {...register("price")} className="w-full rounded-lg border px-3 py-2 text-sm" />
          {errors.price && <p className="text-xs text-red-600 mt-1">{errors.price.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Stock</label>
          <input type="number" {...register("stock")} className="w-full rounded-lg border px-3 py-2 text-sm" />
          {errors.stock && <p className="text-xs text-red-600 mt-1">{errors.stock.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
          <input {...register("category")} className="w-full rounded-lg border px-3 py-2 text-sm" />
          {errors.category && <p className="text-xs text-red-600 mt-1">{errors.category.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Brand</label>
          <input {...register("brand")} className="w-full rounded-lg border px-3 py-2 text-sm" />
          {errors.brand && <p className="text-xs text-red-600 mt-1">{errors.brand.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Image URL</label>
        <input {...register("image")} className="w-full rounded-lg border px-3 py-2 text-sm" />
        {errors.image && <p className="text-xs text-red-600 mt-1">{errors.image.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
        <textarea rows={3} {...register("description")} className="w-full rounded-lg border px-3 py-2 text-sm" />
        {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
      >
        {isSubmitting ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
