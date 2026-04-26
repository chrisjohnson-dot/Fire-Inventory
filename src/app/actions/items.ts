"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const ItemSchema = z.object({
  sku: z.string().min(1).max(64),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  unit: z.string().min(1).max(20),
  quantity: z.coerce.number().int().min(0),
  minQuantity: z.coerce.number().int().min(0),
  expiryDate: z.string().optional(),
  categoryId: z.string().optional(),
  locationId: z.string().optional(),
});

function parseDateOrNull(v: string | undefined) {
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

export async function createItem(input: unknown) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const data = ItemSchema.parse(input);
  const item = await db.item.create({
    data: {
      sku: data.sku.trim(),
      name: data.name.trim(),
      description: data.description?.trim() || null,
      unit: data.unit,
      quantity: data.quantity,
      minQuantity: data.minQuantity,
      expiryDate: parseDateOrNull(data.expiryDate),
      categoryId: data.categoryId || null,
      locationId: data.locationId || null,
    },
  });
  if (data.quantity > 0) {
    await db.transaction.create({
      data: {
        itemId: item.id,
        userId: session.user.id,
        action: "add",
        quantity: data.quantity,
        note: "Initial entry",
      },
    });
  }
  revalidatePath("/items");
  redirect(`/items/${item.id}`);
}

export async function updateItem(id: string, input: unknown) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const data = ItemSchema.parse(input);
  await db.item.update({
    where: { id },
    data: {
      sku: data.sku.trim(),
      name: data.name.trim(),
      description: data.description?.trim() || null,
      unit: data.unit,
      minQuantity: data.minQuantity,
      expiryDate: parseDateOrNull(data.expiryDate),
      categoryId: data.categoryId || null,
      locationId: data.locationId || null,
      // quantity not updated here — use Add/Remove flow for an audit trail
    },
  });
  revalidatePath("/items");
  revalidatePath(`/items/${id}`);
  redirect(`/items/${id}`);
}
