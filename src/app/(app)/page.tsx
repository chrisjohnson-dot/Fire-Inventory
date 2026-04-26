import Link from "next/link";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EXPIRY_WARNING_DAYS, statusOf, statusLabel, statusBadgeClass } from "@/lib/inventory";
import { AlertTriangle, Package, MapPin, Clock, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const items = await db.item.findMany({
    include: { location: true, category: true },
    orderBy: { name: "asc" },
  });

  const totalItems = items.length;
  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const low = items.filter((i) => statusOf(i).some((s) => s === "low" || s === "out"));
  const expiring = items.filter((i) => statusOf(i).some((s) => s === "expiring" || s === "expired"));

  const recent = await db.transaction.findMany({
    include: { item: true, user: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Inventory health at a glance</p>
        </div>
        <Button render={<Link href="/transactions/new" />}>Add / Remove</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Items Tracked" value={totalItems} icon={Package} hint={`${totalQty} units total`} />
        <StatCard
          label="Low / Out of Stock"
          value={low.length}
          icon={AlertTriangle}
          tone={low.length ? "danger" : "ok"}
          href="/items?filter=low"
        />
        <StatCard
          label={`Expiring ≤ ${EXPIRY_WARNING_DAYS}d`}
          value={expiring.length}
          icon={Clock}
          tone={expiring.length ? "warning" : "ok"}
          href="/items?filter=expiring"
        />
        <StatCard label="Locations" value={new Set(items.map((i) => i.locationId)).size} icon={MapPin} href="/locations" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Needs Attention</CardTitle>
            <Button variant="ghost" size="sm" render={<Link href="/items?filter=low" />}>
              View all <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            {low.length === 0 && expiring.length === 0 ? (
              <p className="text-sm text-muted-foreground">All items in good shape.</p>
            ) : (
              <ul className="divide-y">
                {[...low, ...expiring]
                  .filter((it, i, arr) => arr.findIndex((x) => x.id === it.id) === i)
                  .slice(0, 8)
                  .map((it) => {
                    const flags = statusOf(it).filter((s) => s !== "ok");
                    return (
                      <li key={it.id} className="flex items-center justify-between py-2.5">
                        <div className="min-w-0">
                          <Link href={`/items/${it.id}`} className="text-sm font-medium hover:underline">
                            {it.name}
                          </Link>
                          <p className="text-xs text-muted-foreground truncate">
                            {it.sku} · {it.location?.name ?? "—"} · {it.quantity}/{it.minQuantity} {it.unit}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          {flags.map((f) => (
                            <Badge key={f} variant="outline" className={statusBadgeClass(f)}>
                              {statusLabel(f)}
                            </Badge>
                          ))}
                        </div>
                      </li>
                    );
                  })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <Button variant="ghost" size="sm" render={<Link href="/audit" />}>
              View all <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity yet.</p>
            ) : (
              <ul className="divide-y">
                {recent.map((t) => (
                  <li key={t.id} className="py-2.5">
                    <p className="text-sm">
                      <span className="font-medium">{t.user.name}</span>{" "}
                      <span className="text-muted-foreground">
                        {t.action === "add" ? "added" : t.action === "remove" ? "removed" : "adjusted"} {t.quantity} ×
                      </span>{" "}
                      <Link href={`/items/${t.itemId}`} className="font-medium hover:underline">
                        {t.item.name}
                      </Link>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(t.createdAt, "MMM d, h:mm a")} {t.note ? ` · ${t.note}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "neutral",
  href,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  hint?: string;
  tone?: "neutral" | "ok" | "warning" | "danger";
  href?: string;
}) {
  const toneCls = {
    neutral: "text-foreground",
    ok: "text-emerald-600 dark:text-emerald-400",
    warning: "text-amber-600 dark:text-amber-400",
    danger: "text-red-600 dark:text-red-400",
  }[tone];
  const inner = (
    <Card className="hover:bg-accent/30 transition-colors">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{label}</p>
          <Icon className={`h-4 w-4 ${toneCls}`} />
        </div>
        <p className={`mt-2 text-3xl font-semibold ${toneCls}`}>{value}</p>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
