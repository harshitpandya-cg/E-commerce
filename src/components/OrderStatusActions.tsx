"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  OrderStatus,
  getAvailableTransitions,
  REASON_REQUIRED_STATUSES,
} from "@/lib/order-workflow";
import { updateOrderStatusAction } from "@/actions/order.actions";

interface OrderStatusActionsProps {
  orderId: string;
  currentStatus: OrderStatus;
  role: "USER" | "ADMIN";
  deliveredAt?: string | null;
}

export default function OrderStatusActions({
  orderId,
  currentStatus,
  role,
  deliveredAt,
}: OrderStatusActionsProps) {
  const router = useRouter();
  const [selectedTarget, setSelectedTarget] = useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const transitions = getAvailableTransitions(currentStatus, role, deliveredAt);

  if (transitions.length === 0) return null;

  const getButtonLabel = (target: OrderStatus) => {
    if (role === "USER") {
      if (target === "CANCELLED") return "Cancel Order";
      if (target === "RETURN_REQUESTED") return "Request Return";
    }
    return `Mark as ${target.replace("_", " ")}`;
  };

  const handleTransition = async (target: OrderStatus, reasonText?: string) => {
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    const res = await updateOrderStatusAction(orderId, target, reasonText);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Action failed.");
      return;
    }

    setSelectedTarget(null);
    setReason("");
    setSuccessMsg(`Order updated to ${target.replace("_", " ")}.`);
    router.refresh();
  };

  return (
    <div className="space-y-3">
      {error && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {successMsg && (
        <div role="status" className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-700">
          {successMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        {transitions.map((target) => {
          const needsReason = REASON_REQUIRED_STATUSES.includes(target);
          const isCancelOrReject = target === "CANCELLED" || target === "REJECTED";
          return (
            <button
              key={target}
              disabled={loading}
              onClick={() => {
                if (needsReason) {
                  setSelectedTarget(target);
                } else {
                  handleTransition(target);
                }
              }}
              className={`rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isCancelOrReject
                  ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                  : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
              }`}
            >
              {loading ? "Processing..." : getButtonLabel(target)}
            </button>
          );
        })}
      </div>

      {selectedTarget && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <p className="text-sm font-semibold text-slate-900">
            Please provide a reason to {getButtonLabel(selectedTarget).toLowerCase()}:
          </p>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm"
            placeholder="Enter reason..."
          />
          <div className="flex gap-2">
            <button
              disabled={loading || !reason.trim()}
              onClick={() => handleTransition(selectedTarget, reason)}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedTarget(null);
                setReason("");
              }}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
