import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { statusOf, statusLabel, statusBadgeClass } from "@/lib/inventory";
import { format } from "date-fns";
import { ArrowLeft, Pencil } from "lucide-react";
import { ItemTransactionPanel } from "@/components/item-transaction-panel";

export const dynamic = "force-dynamic";

export default async function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await db.item.findUnique({
    where: { id },
    include: {
      category: true,
      location: true,
      transactions: {
        include: { user: true },
        orderBy: { createdAt: "desc" },
        take: 50,
      },
    },
  });
  if (!item) notFound();
  const flags = statusOf(item);

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" render={<Link href="/items" />} className="-ml-2 mb-2">
          <ArrowLeft className="h-4 w-4 mr-1" /> Items
        </Button>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{item.name}</h1>
            <p className="text-sm text-muted-foreground font-mono">{item.sku}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {flags.map((f) => (
                <Badge key={f} variant="outline" className={statusBadgeClass(f)}>
                  {statusLabel(f)}
                </Badge>
              ))}
            </div>
            <Button variant="outline" size="sm" render={<Link href={`/items/${item.id}/edit`} />}>
              <Pencil className="h-3.5 w-3.5 mr-1.5" /> Edit
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Quick Adjust</CardTitle>
          </CardHeader>
          <CardContent>
            <ItemTransactionPanel itemId={item.id} unit={item.unit} currentQty={item.quantity} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Detail label="On hand" value={`${item.quantity} ${item.unit}`} />
            <Detail label="Min stock" value={`${item.minQuantity} ${item.unit}`} />
            <Detail label="Category" value={item.category?.name ?? "—"} />
            <Detail label="Location" value={item.location?.name ?? "—"} />
            <Detail
              label="Expiry"
              value={item.expiryDate ? format(item.expiryDate, "MMM d, yyyy") : "—"}
            />
            <Detail label="Created" value={format(item.createdAt, "MMM d, yyyy")} />
            {item.description && (
              <>
                <Separator />
                <p className="text-muted-foreground">{item.description}</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {item.transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No transactions yet.</p>
          ) : (
            <ul className="divide-y">
              {item.transactions.map((t) => (
                <li key={t.id} className="flex items-start justify-between py-3">
                  <div>
                    <p className="text-sm">
                      <span className="font-medium">{t.user.name}</span>{" "}
                      <span className="text-muted-foreground">
                        {t.action === "add" ? "added" : t.action === "remove" ? "removed" : "set qty to"}
                      </span>{" "}
                      <span className="font-medium">{t.quantity}</span>{" "}
                      <span className="text-muted-foreground">{item.unit}</span>
                    </p>
                    {t.note && <p className="text-xs text-muted-foreground mt-0.5">{t.note}</p>}
                  </div>
                  <p className="text-xs text-muted-foreground whitespace-nowrap">
                    {format(t.createdAt, "MMM d, yyyy h:mm a")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}
