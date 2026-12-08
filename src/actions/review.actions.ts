"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { reviewSchema } from "@/lib/validations";
import { upsertReview, deleteUserReview } from "@/services/review.service";

export async function submitReviewAction(
  productId: string,
  slug: string,
  formData: { rating: number; comment: string }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Please sign in to leave a review." };
  }

  const parsed = reviewSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      error: "Validation failed",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await upsertReview({
      userId: session.user.id,
      productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });
    revalidatePath(`/products/${slug}`);
    revalidatePath(`/products/${productId}`);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to submit review.",
    };
  }
}

export async function deleteReviewAction(reviewId: string, slug: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const productId = await deleteUserReview(session.user.id, reviewId);
    revalidatePath(`/products/${slug}`);
    revalidatePath(`/products/${productId}`);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete review.",
    };
  }
}
