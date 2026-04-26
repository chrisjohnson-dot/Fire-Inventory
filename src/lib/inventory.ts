export type ItemStatus = "ok" | "low" | "out" | "expiring" | "expired";

export const EXPIRY_WARNING_DAYS = 60;

export function statusOf(item: {
  quantity: number;
  minQuantity: number;
  expiryDate: Date | string | null;
}): ItemStatus[] {
  const flags: ItemStatus[] = [];
  if (item.quantity <= 0) flags.push("out");
  else if (item.quantity < item.minQuantity) flags.push("low");

  if (item.expiryDate) {
    const exp = new Date(item.expiryDate);
    const now = new Date();
    const daysUntil = Math.ceil((exp.getTime() - now.getTime()) / 86_400_000);
    if (daysUntil < 0) flags.push("expired");
    else if (daysUntil <= EXPIRY_WARNING_DAYS) flags.push("expiring");
  }
  if (flags.length === 0) flags.push("ok");
  return flags;
}

export function statusLabel(status: ItemStatus): string {
  return {
    ok: "OK",
    low: "Low Stock",
    out: "Out",
    expiring: "Expiring",
    expired: "Expired",
  }[status];
}

export function statusBadgeClass(status: ItemStatus): string {
  return {
    ok: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    low: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    out: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
    expiring: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    expired: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  }[status];
}
