import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review, IReview } from "@/models/Review";
import { Types } from "mongoose";

export async function recalculateProductRating(productId: string): Promise<void> {
  await connectDB();
  const stats = await Review.aggregate([
    { $match: { product: new Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats[0]?.avgRating ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const numReviews = stats[0]?.numReviews ?? 0;

  await Product.findByIdAndUpdate(productId, {
    rating: avgRating,
    numReviews,
  });
}

export async function getProductReviews(productId: string) {
  await connectDB();
  return Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();
}

export async function canUserReviewProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  await connectDB();
  const deliveredOrder = await Order.exists({
    user: userId,
    "items.product": productId,
    status: "DELIVERED",
  });
  return Boolean(deliveredOrder);
}

export async function upsertReview(params: {
  userId: string;
  productId: string;
  rating: number;
  comment: string;
}): Promise<IReview> {
  await connectDB();
  const { userId, productId, rating, comment } = params;

  const eligible = await canUserReviewProduct(userId, productId);
  if (!eligible) {
    throw new Error("You can only review products from delivered orders.");
  }

  const review = await Review.findOneAndUpdate(
    { user: userId, product: productId },
    { $set: { rating, comment } },
    { upsert: true, new: true, runValidators: true }
  ).lean<IReview>();

  await recalculateProductRating(productId);
  return review;
}

export async function deleteUserReview(
  userId: string,
  reviewId: string
): Promise<string> {
  await connectDB();
  const review = await Review.findById(reviewId);
  if (!review) {
    throw new Error("Review not found.");
  }
  if (String(review.user) !== userId) {
    throw new Error("Unauthorized to delete this review.");
  }
  const productId = String(review.product);
  await review.deleteOne();
  await recalculateProductRating(productId);
  return productId;
}
