"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createItem, updateItem } from "@/app/actions/items";
import { toast } from "sonner";

type Initial = {
  id?: string;
  sku?: string;
  name?: string;
  description?: string | null;
  unit?: string;
  quantity?: number;
  minQuantity?: number;
  expiryDate?: Date | null;
  categoryId?: string | null;
  locationId?: string | null;
};

export function ItemForm({
  initial,
  categories,
  locations,
}: {
  initial?: Initial;
  categories: { id: string; name: string }[];
  locations: { id: string; name: string }[];
}) {
  const isEdit = !!initial?.id;
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    sku: initial?.sku ?? "",
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    unit: initial?.unit ?? "each",
    quantity: String(initial?.quantity ?? 0),
    minQuantity: String(initial?.minQuantity ?? 0),
    expiryDate: initial?.expiryDate
      ? new Date(initial.expiryDate).toISOString().slice(0, 10)
      : "",
    categoryId: initial?.categoryId ?? "",
    locationId: initial?.locationId ?? "",
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        const payload = {
          sku: form.sku,
          name: form.name,
          description: form.description || undefined,
          unit: form.unit,
          quantity: form.quantity,
          minQuantity: form.minQuantity,
          expiryDate: form.expiryDate || undefined,
          categoryId: form.categoryId || undefined,
          locationId: form.locationId || undefined,
        };
        if (isEdit) await updateItem(initial!.id!, payload);
        else await createItem(payload);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Failed";
        if (msg !== "NEXT_REDIRECT") toast.error(msg);
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="sku">SKU</Label>
          <Input
            id="sku"
            required
            value={form.sku}
            onChange={(e) => set("sku", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            required
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={2}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="unit">Unit</Label>
          <Input
            id="unit"
            required
            value={form.unit}
            onChange={(e) => set("unit", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="quantity">
            {isEdit ? "Quantity (read-only)" : "Starting quantity"}
          </Label>
          <Input
            id="quantity"
            type="number"
            min={0}
            disabled={isEdit}
            value={form.quantity}
            onChange={(e) => set("quantity", e.target.value)}
          />
          {isEdit && (
            <p className="text-xs text-muted-foreground">
              Use Add / Remove to change quantity (preserves audit trail).
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="min">Low-stock threshold</Label>
          <Input
            id="min"
            type="number"
            min={0}
            value={form.minQuantity}
            onChange={(e) => set("minQuantity", e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="expiry">Expiry date</Label>
          <Input
            id="expiry"
            type="date"
            value={form.expiryDate}
            onChange={(e) => set("expiryDate", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={form.categoryId} onValueChange={(v) => set("categoryId", v ?? "")}>
            <SelectTrigger>
              <SelectValue placeholder="None" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Location</Label>
          <Select value={form.locationId} onValueChange={(v) => set("locationId", v ?? "")}>
            <SelectTrigger>
              <SelectValue placeholder="None" />
            </SelectTrigger>
            <SelectContent>
              {locations.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : isEdit ? "Save changes" : "Create item"}
      </Button>
    </form>
  );
}
