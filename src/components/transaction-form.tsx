"use client";

import { useState, useTransition } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { recordTransaction } from "@/app/actions/transactions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type Item = { id: string; name: string; sku: string; unit: string; quantity: number; location: string | null };
type Action = "add" | "remove" | "adjust";

export function TransactionForm({ items }: { items: Item[] }) {
  const router = useRouter();
  const [action, setAction] = useState<Action>("add");
  const [itemId, setItemId] = useState<string>("");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();
  const selected = items.find((i) => i.id === itemId);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!itemId) {
      toast.error("Pick an item");
      return;
    }
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty < 1) {
      toast.error("Quantity must be at least 1");
      return;
    }
    startTransition(async () => {
      try {
        const result = await recordTransaction({ itemId, action, quantity: qty, note });
        toast.success(`Saved · ${selected?.name} now ${result.newQty} ${selected?.unit}`);
        setQuantity("1");
        setNote("");
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <Tabs value={action} onValueChange={(v) => setAction(v as Action)}>
        <TabsList>
          <TabsTrigger value="add">Add</TabsTrigger>
          <TabsTrigger value="remove">Remove</TabsTrigger>
          <TabsTrigger value="adjust">Set Qty</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-2">
        <Label>Item</Label>
        <Select value={itemId} onValueChange={(v) => setItemId(v ?? "")}>
          <SelectTrigger>
            <SelectValue placeholder="Search and select an item..." />
          </SelectTrigger>
          <SelectContent>
            {items.map((it) => (
              <SelectItem key={it.id} value={it.id}>
                {it.name} <span className="text-muted-foreground">· {it.sku} · {it.location ?? "no location"} · {it.quantity} on hand</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="qty">{action === "adjust" ? "Set quantity to" : "Quantity"}</Label>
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
            placeholder={action === "remove" ? "e.g. Used on call" : "Reason / source"}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Record Transaction"}
      </Button>
    </form>
  );
}
