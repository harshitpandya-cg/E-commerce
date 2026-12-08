import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type RevenueEntryType = "SALE" | "REFUND";

export interface IRevenueEntry extends Document {
  order: Types.ObjectId;
  type: RevenueEntryType;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const RevenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: true }
);

RevenueEntrySchema.index({ order: 1, type: 1 }, { unique: true });

export const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntry>("RevenueEntry", RevenueEntrySchema);
