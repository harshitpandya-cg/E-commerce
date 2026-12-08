"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Star, Trash2 } from "lucide-react";
import { reviewSchema } from "@/lib/validations";
import { submitReviewAction, deleteReviewAction } from "@/actions/review.actions";

type ReviewFormValues = z.infer<typeof reviewSchema>;

interface ReviewItem {
  _id: string;
  user: { _id: string; name: string };
  rating: number;
  comment: string;
  createdAt: string;
}

export default function ProductReviews({
  productId,
  slug,
  reviews,
  canReview,
  currentUserId,
}: {
  productId: string;
  slug: string;
  reviews: ReviewItem[];
  canReview: boolean;
  currentUserId?: string;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, comment: "" },
  });

  const onSubmit = async (data: ReviewFormValues) => {
    setServerError(null);
    const res = await submitReviewAction(productId, slug, data);
    if (!res.success) {
      setServerError(res.error || "Unable to submit review.");
      return;
    }
    reset();
    router.refresh();
  };

  const handleDelete = async (reviewId: string) => {
    await deleteReviewAction(reviewId, slug);
    router.refresh();
  };

  return (
    <div className="mt-12 border-t border-gray-200 pt-10">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        Customer Reviews ({reviews.length})
      </h2>

      {canReview ? (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mb-8 rounded-xl border border-gray-200 bg-white p-5 space-y-4"
        >
          <h3 className="text-base font-semibold text-gray-900">
            Write a Verified Purchase Review
          </h3>

          {serverError && (
            <p className="text-sm text-red-600">{serverError}</p>
          )}

          <div>
            <label htmlFor="rating" className="block text-sm font-medium text-gray-700 mb-1">
              Rating (1–5)
            </label>
            <select
              id="rating"
              {...register("rating")}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Star{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
            {errors.rating && (
              <p className="mt-1 text-xs text-red-600">{errors.rating.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
              Comment
            </label>
            <textarea
              id="comment"
              rows={3}
              {...register("comment")}
              className="w-full rounded-lg border border-gray-300 p-2.5 text-sm"
              placeholder="Share your experience with this product..."
            />
            {errors.comment && (
              <p className="mt-1 text-xs text-red-600">{errors.comment.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      ) : (
        <p className="mb-6 text-sm text-gray-500">
          Only customers who have received this product (DELIVERED order) can leave a review.
        </p>
      )}

      <div className="space-y-4">
        {reviews.map((rev) => (
          <div
            key={rev._id}
            className="rounded-xl border border-gray-200 bg-white p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-gray-900">
                  {rev.user?.name || "Customer"}
                </span>
                <span className="inline-flex items-center gap-0.5 text-xs text-amber-500 font-medium">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  {rev.rating}
                </span>
              </div>
              {currentUserId && rev.user?._id === currentUserId && (
                <button
                  onClick={() => handleDelete(rev._id)}
                  className="text-gray-400 hover:text-red-600"
                  aria-label="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="text-sm text-gray-700">{rev.comment}</p>
            <p className="text-xs text-gray-400 mt-2">
              {new Date(rev.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
