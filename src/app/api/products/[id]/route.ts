import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  getProductByIdOrSlug,
  updateProduct,
  deleteProduct,
} from "@/services/product.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

async function checkAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user?.id) return 401;
  if (role !== "ADMIN") return 403;
  return null;
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const errStatus = await checkAdmin();
  if (errStatus) {
    return NextResponse.json({ error: errStatus === 401 ? "Unauthorized" : "Forbidden" }, { status: errStatus });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }
  const { id } = await params;
  const updated = await updateProduct(id, body);
  if (!updated) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product: updated });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return PUT(req, context);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const errStatus = await checkAdmin();
  if (errStatus) {
    return NextResponse.json({ error: errStatus === 401 ? "Unauthorized" : "Forbidden" }, { status: errStatus });
  }
  const { id } = await params;
  await deleteProduct(id);
  return new NextResponse(null, { status: 204 });
}
