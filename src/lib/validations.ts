import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-workflow";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const checkoutSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(80),
  phone: z
    .string()
    .regex(/^[0-9+\-\s]{10,15}$/, "Please enter a valid phone number"),
  address: z.string().min(5, "Street address is required").max(200),
  city: z.string().min(2, "City is required").max(60),
  state: z.string().min(2, "State is required").max(60),
  pincode: z
    .string()
    .regex(/^[0-9]{5,6}$/, "Please enter a valid 5 or 6 digit pincode"),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Rating must be 1-5").max(5, "Rating must be 1-5"),
  comment: z
    .string()
    .min(5, "Review comment must be at least 5 characters")
    .max(1000, "Review comment cannot exceed 1000 characters"),
});

export const productSchema = z.object({
  name: z.string().min(2, "Product name is required").max(120),
  slug: z
    .string()
    .min(2, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  detailedDescription: z.string().optional(),
  price: z.coerce.number().min(1, "Price must be at least 1"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  category: z.string().min(2, "Category is required"),
  subcategory: z.string().optional(),
  brand: z.string().min(2, "Brand is required"),
  image: z.string().url("Please enter a valid image URL"),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const orderStatusSchema = z.object({
  targetStatus: z.enum(ORDER_STATUSES),
  reason: z.string().max(500).optional(),
});
