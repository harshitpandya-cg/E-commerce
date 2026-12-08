import { NextResponse } from "next/server";
import { getProductReviews } from "@/services/review.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const reviews = await getProductReviews(id);
  return NextResponse.json({ reviews });
}
