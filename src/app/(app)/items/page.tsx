import Link from "next/link";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { statusOf, statusLabel, statusBadgeClass } from "@/lib/inventory";
import { ItemFilters } from "@/components/item-filters";
import { Plus } from "lucide-react";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

type Search = {
  q?: string;
  location?: string;
  category?: string;
  filter?: string;
};

export default async function ItemsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const [items, locations, categories] = await Promise.all([
    db.item.findMany({
      include: { location: true, category: true },
      orderBy: [{ name: "asc" }],
    }),
    db.location.findMany({ orderBy: { name: "asc" } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const q = (sp.q ?? "").toLowerCase().trim();
  const filter = sp.filter ?? "all";

  const filtered = items.filter((it) => {
    if (q && !`${it.name} ${it.sku}`.toLowerCase().includes(q)) return false;
    if (sp.location && it.locationId !== sp.location) return false;
    if (sp.category && it.categoryId !== sp.category) return false;
    const flags = statusOf(it);
    if (filter === "low" && !flags.some((s) => s === "low" || s === "out")) return false;
    if (filter === "expiring" && !flags.some((s) => s === "expiring" || s === "expired")) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Items</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} of {items.length} items
          </p>
        </div>
        <Button render={<Link href="/items/new" />}>
          <Plus className="h-4 w-4 mr-1.5" /> New Item
        </Button>
      </div>

      <ItemFilters
        locations={locations.map((l) => ({ id: l.id, name: l.name }))}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Min</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-8">
                    No items match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((it) => {
                  const flags = statusOf(it);
                  return (
                    <TableRow key={it.id}>
                      <TableCell className="font-medium">
                        <Link href={`/items/${it.id}`} className="hover:underline">
                          {it.name}
                        </Link>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{it.sku}</TableCell>
                      <TableCell className="text-sm">{it.category?.name ?? "—"}</TableCell>
                      <TableCell className="text-sm">{it.location?.name ?? "—"}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {it.quantity} <span className="text-muted-foreground text-xs">{it.unit}</span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">{it.minQuantity}</TableCell>
                      <TableCell className="text-sm">
                        {it.expiryDate ? format(it.expiryDate, "MMM d, yyyy") : "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {flags.map((f) => (
                            <Badge key={f} variant="outline" className={statusBadgeClass(f)}>
                              {statusLabel(f)}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
