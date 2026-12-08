export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "REJECTED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: ["RETURNED", "RETURN_REJECTED"],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const ADMIN_ONLY_TARGET_STATUSES: OrderStatus[] = [
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const USER_ALLOWED_TARGET_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "RETURN_REQUESTED",
];

export const REASON_REQUIRED_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURN_REJECTED",
];

export const STOCK_RESTORE_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];

export const RETURN_WINDOW_DAYS = 7;

export function isValidTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_ORDER_TRANSITIONS[from]?.includes(to) ?? false;
}

export function isReturnWindowValid(deliveredAt?: Date | string | null): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = new Date(deliveredAt);
  const diffMs = Date.now() - deliveredDate.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays <= RETURN_WINDOW_DAYS;
}

export function getAvailableTransitions(
  currentStatus: OrderStatus,
  role: "USER" | "ADMIN",
  deliveredAt?: Date | string | null
): OrderStatus[] {
  const allowed = ALLOWED_ORDER_TRANSITIONS[currentStatus] ?? [];
  if (role === "ADMIN") {
    return allowed.filter((s) => ADMIN_ONLY_TARGET_STATUSES.includes(s));
  }
  return allowed.filter((s) => {
    if (!USER_ALLOWED_TARGET_STATUSES.includes(s)) return false;
    if (s === "RETURN_REQUESTED") return isReturnWindowValid(deliveredAt);
    return true;
  });
}
