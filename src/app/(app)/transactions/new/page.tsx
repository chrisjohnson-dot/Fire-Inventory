import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionForm } from "@/components/transaction-form";

export const dynamic = "force-dynamic";

export default async function NewTransactionPage() {
  const items = await db.item.findMany({
    include: { location: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Add / Remove Inventory</h1>
        <p className="text-sm text-muted-foreground">
          Record a transaction. Logged with your name and timestamp.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">New Transaction</CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionForm
            items={items.map((i) => ({
              id: i.id,
              name: i.name,
              sku: i.sku,
              unit: i.unit,
              quantity: i.quantity,
              location: i.location?.name ?? null,
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
