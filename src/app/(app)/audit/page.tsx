import Link from "next/link";
import { db } from "@/lib/db";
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
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const txns = await db.transaction.findMany({
    include: { item: true, user: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Audit Log</h1>
        <p className="text-sm text-muted-foreground">
          Last {txns.length} transactions · who did what, when
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Who</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Item</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead>Note</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {txns.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">
                    No transactions yet.
                  </TableCell>
                </TableRow>
              ) : (
                txns.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="text-sm whitespace-nowrap">
                      {format(t.createdAt, "MMM d, h:mm a")}
                    </TableCell>
                    <TableCell className="text-sm font-medium">{t.user.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        t.action === "add"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : t.action === "remove"
                          ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                          : "bg-muted"
                      }>
                        {t.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      <Link href={`/items/${t.itemId}`} className="hover:underline">
                        {t.item.name}
                      </Link>
                      <span className="text-muted-foreground"> · {t.item.sku}</span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{t.quantity}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                      {t.note ?? "—"}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
