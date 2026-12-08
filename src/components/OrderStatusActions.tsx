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

  const transitions = getAvailableTransitions(currentStatus, role, deliveredAt);

  if (transitions.length === 0) return null;

  const handleTransition = async (target: OrderStatus, reasonText?: string) => {
    setLoading(true);
    setError(null);
    const res = await updateOrderStatusAction(orderId, target, reasonText);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Action failed.");
      return;
    }

    setSelectedTarget(null);
    setReason("");
    router.refresh();
  };

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {transitions.map((target) => {
          const needsReason = REASON_REQUIRED_STATUSES.includes(target);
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
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-50"
            >
              Mark as {target.replace("_", " ")}
            </button>
          );
        })}
      </div>

      {selectedTarget && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-3">
          <p className="text-sm font-medium text-gray-900">
            Provide a reason for {selectedTarget.replace("_", " ")}:
          </p>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm"
            placeholder="Enter reason..."
          />
          <div className="flex gap-2">
            <button
              disabled={loading || !reason.trim()}
              onClick={() => handleTransition(selectedTarget, reason)}
              className="rounded-lg bg-black px-4 py-2 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {loading ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedTarget(null);
                setReason("");
              }}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-medium text-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
