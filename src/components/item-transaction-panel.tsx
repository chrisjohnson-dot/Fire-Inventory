"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { recordTransaction } from "@/app/actions/transactions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type Action = "add" | "remove" | "adjust";

export function ItemTransactionPanel({
  itemId,
  unit,
  currentQty,
}: {
  itemId: string;
  unit: string;
  currentQty: number;
}) {
  const [action, setAction] = useState<Action>("add");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function submit() {
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty < 1) {
      toast.error("Quantity must be at least 1");
      return;
    }
    startTransition(async () => {
      try {
        const result = await recordTransaction({ itemId, action, quantity: qty, note });
        toast.success(
          `Updated · new qty ${result.newQty} ${unit}`,
        );
        setQuantity("1");
        setNote("");
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to record");
      }
    });
  }

  return (
    <Tabs value={action} onValueChange={(v) => setAction(v as Action)}>
      <TabsList>
        <TabsTrigger value="add">Add</TabsTrigger>
        <TabsTrigger value="remove">Remove</TabsTrigger>
        <TabsTrigger value="adjust">Set Qty</TabsTrigger>
      </TabsList>
      <TabsContent value={action} className="mt-4 space-y-4">
        <p className="text-sm text-muted-foreground">
          Current on hand: <span className="font-medium text-foreground">{currentQty} {unit}</span>
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="qty">
              {action === "adjust" ? "Set quantity to" : "Quantity"}
            </Label>
            <Input
              id="qty"
              type="number"
              min={action === "adjust" ? 0 : 1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">Note (optional)</Label>
            <Input
              id="note"
              placeholder={action === "remove" ? "e.g. Used on call" : "e.g. Received from supplier"}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>
        <Button onClick={submit} disabled={pending}>
          {pending ? "Saving..." : action === "add" ? "Add to inventory" : action === "remove" ? "Remove from inventory" : "Set quantity"}
        </Button>
      </TabsContent>
    </Tabs>
  );
}
