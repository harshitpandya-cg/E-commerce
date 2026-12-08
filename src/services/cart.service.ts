import { connectDB } from "@/lib/db";
import { Cart, ICartItem } from "@/models/Cart";
import { Product, IProduct } from "@/models/Product";
import { Types } from "mongoose";

export interface PopulatedCartItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  stock: number;
  variant?: string;
  quantity: number;
}

export interface GuestCartInput {
  productId: string;
  variant?: string;
  quantity: number;
}

function formatCartItems(
  items: Array<{ product: IProduct | null; variant?: string; quantity: number }>
): PopulatedCartItem[] {
  const result: PopulatedCartItem[] = [];
  for (const item of items) {
    if (!item.product || !item.product.isActive || item.product.stock <= 0) {
      continue;
    }
    const clampedQty = Math.min(Math.max(1, item.quantity), item.product.stock);
    result.push({
      productId: String(item.product._id),
      name: item.product.name,
      slug: item.product.slug,
      price: item.product.price,
      image: item.product.image,
      stock: item.product.stock,
      variant: item.variant,
      quantity: clampedQty,
    });
  }
  return result;
}

export async function getUserCart(userId: string): Promise<PopulatedCartItem[]> {
  await connectDB();
  const cart = await Cart.findOne({ user: userId }).populate("items.product").lean();
  if (!cart) return [];
  return formatCartItems(
    cart.items as unknown as Array<{ product: IProduct | null; variant?: string; quantity: number }>
  );
}

export async function syncAndMergeCart(
  userId: string,
  guestItems: GuestCartInput[]
): Promise<PopulatedCartItem[]> {
  await connectDB();
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: new Types.ObjectId(userId), items: [] });
  }

  for (const guestItem of guestItems) {
    if (!Types.ObjectId.isValid(guestItem.productId)) continue;
    const product = await Product.findById(guestItem.productId).lean<IProduct | null>();
    if (!product || !product.isActive || product.stock <= 0) continue;

    const existingIndex = cart.items.findIndex(
      (i) =>
        String(i.product) === guestItem.productId &&
        (i.variant || "") === (guestItem.variant || "")
    );

    if (existingIndex >= 0) {
      const combined = cart.items[existingIndex].quantity + guestItem.quantity;
      cart.items[existingIndex].quantity = Math.min(combined, product.stock);
    } else {
      cart.items.push({
        product: new Types.ObjectId(guestItem.productId),
        variant: guestItem.variant,
        quantity: Math.min(Math.max(1, guestItem.quantity), product.stock),
      });
    }
  }

  // Filter out inactive or deleted products
  const validItems: ICartItem[] = [];
  for (const item of cart.items) {
    const product = await Product.findById(item.product).lean<IProduct | null>();
    if (product && product.isActive && product.stock > 0) {
      validItems.push({
        product: item.product,
        variant: item.variant,
        quantity: Math.min(item.quantity, product.stock),
      });
    }
  }

  cart.items = validItems;
  await cart.save();
  return getUserCart(userId);
}

export async function saveUserCart(
  userId: string,
  items: GuestCartInput[]
): Promise<PopulatedCartItem[]> {
  await connectDB();
  const validItems: ICartItem[] = [];

  for (const item of items) {
    if (!Types.ObjectId.isValid(item.productId)) continue;
    const product = await Product.findById(item.productId).lean<IProduct | null>();
    if (!product || !product.isActive || product.stock <= 0) continue;
    validItems.push({
      product: new Types.ObjectId(item.productId),
      variant: item.variant,
      quantity: Math.min(Math.max(1, item.quantity), product.stock),
    });
  }

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: validItems } },
    { upsert: true, new: true }
  );

  return getUserCart(userId);
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectDB();
  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
}
