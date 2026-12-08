"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { productSchema } from "@/lib/validations";
import {
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/product.service";

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user?.id || role !== "ADMIN") {
    throw new Error("Admin access required.");
  }
}

export async function createProductAction(formData: {
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subcategory?: string;
  brand: string;
  image: string;
  isFeatured?: boolean;
}) {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(formData);
    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    await createProduct(parsed.data);
    revalidatePath("/products");
    revalidatePath("/");
    revalidatePath("/admin/products");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create product.",
    };
  }
}

export async function updateProductAction(
  id: string,
  formData: Partial<{
    name: string;
    slug: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    subcategory?: string;
    brand: string;
    image: string;
    isFeatured?: boolean;
    isActive?: boolean;
  }>
) {
  try {
    await requireAdmin();
    await updateProduct(id, formData);
    revalidatePath("/products");
    revalidatePath("/");
    revalidatePath("/admin/products");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update product.",
    };
  }
}

export async function deleteProductAction(id: string) {
  try {
    await requireAdmin();
    const res = await deleteProduct(id);
    revalidatePath("/products");
    revalidatePath("/");
    revalidatePath("/admin/products");
    return { success: true, ...res };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete product.",
    };
  }
}
