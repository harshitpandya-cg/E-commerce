import {
  Check,
  Clock,
  PackageCheck,
  Truck,
  MapPin,
  Home,
  XCircle,
  RotateCcw,
} from "lucide-react";
import { OrderStatus } from "@/lib/order-workflow";

interface StatusHistoryEntry {
  status: OrderStatus;
  role: "USER" | "ADMIN";
  reason?: string;
  changedAt: string;
}

interface OrderTrackingTimelineProps {
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  deliveredAt?: string | null;
}

export default function OrderTrackingTimeline({
  status,
  statusHistory,
  deliveredAt,
}: OrderTrackingTimelineProps) {
  const findTimestamp = (target: OrderStatus): string | null => {
    const entry = statusHistory.find((h) => h.status === target);
    return entry ? new Date(entry.changedAt).toLocaleString() : null;
  };

  if (status === "CANCELLED" || status === "REJECTED") {
    const terminalEntry = statusHistory.find((h) => h.status === status);
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/70 p-6">
        <div className="flex items-start gap-3">
          <XCircle className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-red-900">
              Order {status === "CANCELLED" ? "Cancelled" : "Rejected"}
            </h2>
            <p className="text-sm text-red-700 mt-1">
              {terminalEntry?.reason
                ? `Reason: ${terminalEntry.reason}`
                : "This order is no longer active."}
            </p>
            {terminalEntry && (
              <p className="text-xs text-red-600 mt-1.5">
                {new Date(terminalEntry.changedAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isReturnFlow =
    status === "RETURN_REQUESTED" ||
    status === "RETURNED" ||
    status === "RETURN_REJECTED";

  const stepLevel =
    status === "PENDING"
      ? 1
      : status === "CONFIRMED"
      ? 2
      : status === "SHIPPED"
      ? 3
      : 5; // DELIVERED or return flow means delivery completed

  const stages = [
    {
      label: "Order Placed",
      desc: "We received your order",
      time: findTimestamp("PENDING"),
      completed: stepLevel >= 1,
      active: status === "PENDING",
      icon: Clock,
    },
    {
      label: "Order Confirmed",
      desc: "Seller confirmed your order",
      time: findTimestamp("CONFIRMED"),
      completed: stepLevel >= 2,
      active: status === "CONFIRMED",
      icon: PackageCheck,
    },
    {
      label: "Shipped",
      desc: "Handed over to courier",
      time: findTimestamp("SHIPPED"),
      completed: stepLevel >= 3,
      active: status === "SHIPPED",
      icon: Truck,
    },
    {
      label: "Out for Delivery",
      desc: "Courier is on the way",
      time: null,
      completed: stepLevel >= 5,
      active: false,
      icon: MapPin,
    },
    {
      label: "Delivered",
      desc: "Package delivered",
      time: deliveredAt
        ? new Date(deliveredAt).toLocaleString()
        : findTimestamp("DELIVERED"),
      completed: stepLevel >= 5,
      active: status === "DELIVERED",
      icon: Home,
    },
  ];

  const returnRequestedEntry = statusHistory.find(
    (h) => h.status === "RETURN_REQUESTED"
  );
  const returnDecisionEntry = statusHistory.find(
    (h) => h.status === "RETURNED" || h.status === "RETURN_REJECTED"
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-6">
          Order Tracking
        </h2>

        {/* Desktop horizontal stepper */}
        <div className="hidden md:grid md:grid-cols-5 gap-3 relative">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <div key={stage.label} className="relative flex flex-col items-center text-center">
                {idx < stages.length - 1 && (
                  <div
                    className={`absolute top-5 left-1/2 w-full h-0.5 ${
                      stage.completed && stages[idx + 1].completed
                        ? "bg-emerald-500"
                        : "bg-slate-200"
                    }`}
                  />
                )}
                <div
                  className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                    stage.completed
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : stage.active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-400"
                  }`}
                >
                  {stage.completed ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>
                <p
                  className={`mt-3 text-xs font-semibold ${
                    stage.completed || stage.active
                      ? "text-slate-900"
                      : "text-slate-400"
                  }`}
                >
                  {stage.label}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">{stage.desc}</p>
                {stage.time && (
                  <p className="text-[10px] text-slate-400 mt-1">{stage.time}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile vertical timeline */}
        <div className="md:hidden space-y-5">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <div key={stage.label} className="flex gap-3.5 relative">
                {idx < stages.length - 1 && (
                  <div
                    className={`absolute left-4 top-9 bottom-[-20px] w-0.5 ${
                      stage.completed && stages[idx + 1].completed
                        ? "bg-emerald-500"
                        : "bg-slate-200"
                    }`}
                  />
                )}
                <div
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                    stage.completed
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-200 bg-white text-slate-400"
                  }`}
                >
                  {stage.completed ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                </div>
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      stage.completed ? "text-slate-900" : "text-slate-400"
                    }`}
                  >
                    {stage.label}
                  </p>
                  <p className="text-xs text-slate-500">{stage.desc}</p>
                  {stage.time && (
                    <p className="text-[11px] text-slate-400 mt-0.5">{stage.time}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isReturnFlow && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 space-y-2">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
            <RotateCcw className="h-4 w-4" />
            <span>Return Process: {status.replace("_", " ")}</span>
          </div>
          {returnRequestedEntry && (
            <p className="text-xs text-amber-800">
              Requested on {new Date(returnRequestedEntry.changedAt).toLocaleString()}
              {returnRequestedEntry.reason ? ` — Reason: ${returnRequestedEntry.reason}` : ""}
            </p>
          )}
          {returnDecisionEntry && (
            <p className="text-xs text-amber-900 font-medium">
              Admin Decision ({returnDecisionEntry.status.replace("_", " ")}) on{" "}
              {new Date(returnDecisionEntry.changedAt).toLocaleString()}
              {returnDecisionEntry.reason ? ` — ${returnDecisionEntry.reason}` : ""}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
