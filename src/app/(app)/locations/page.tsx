import Link from "next/link";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { statusOf, statusLabel, statusBadgeClass } from "@/lib/inventory";

export const dynamic = "force-dynamic";

export default async function LocationsPage() {
  const locations = await db.location.findMany({
    include: {
      items: { include: { category: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Locations</h1>
        <p className="text-sm text-muted-foreground">
          {locations.length} locations · click an item to view detail
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {locations.map((loc) => {
          const totalQty = loc.items.reduce((s, i) => s + i.quantity, 0);
          const issues = loc.items.filter((i) => statusOf(i).some((s) => s !== "ok")).length;
          return (
            <Card key={loc.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{loc.name}</CardTitle>
                    {loc.notes && <p className="text-xs text-muted-foreground mt-0.5">{loc.notes}</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-semibold tabular-nums">{loc.items.length}</p>
                    <p className="text-xs text-muted-foreground">items · {totalQty} units</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {loc.items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No items here yet.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {loc.items.map((it) => {
                      const flags = statusOf(it).filter((f) => f !== "ok");
                      return (
                        <li key={it.id} className="flex items-center justify-between text-sm">
                          <Link href={`/items/${it.id}`} className="truncate hover:underline">
                            {it.name}
                          </Link>
                          <div className="flex items-center gap-2">
                            <span className="tabular-nums text-muted-foreground">
                              {it.quantity}/{it.minQuantity}
                            </span>
                            {flags.map((f) => (
                              <Badge key={f} variant="outline" className={statusBadgeClass(f) + " text-[10px] px-1.5 py-0"}>
                                {statusLabel(f)}
                              </Badge>
                            ))}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {issues > 0 && (
                  <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
                    {issues} item{issues === 1 ? "" : "s"} need attention
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
