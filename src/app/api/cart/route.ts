import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { z } from "zod";
import {
  getUserCart,
  syncAndMergeCart,
  saveUserCart,
  clearUserCart,
} from "@/services/cart.service";

const cartPayloadSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variant: z.string().optional(),
      quantity: z.number().int().min(1),
    })
  ),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const items = await getUserCart(session.user.id);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const parsed = cartPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const items = await syncAndMergeCart(session.user.id, parsed.data.items);
  return NextResponse.json({ items });
}

export async function PUT(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const parsed = cartPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const items = await saveUserCart(session.user.id, parsed.data.items);
  return NextResponse.json({ items });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await clearUserCart(session.user.id);
  return NextResponse.json({ items: [] });
}
