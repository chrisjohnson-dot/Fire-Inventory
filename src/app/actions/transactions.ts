"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const TxnSchema = z.object({
  itemId: z.string().min(1),
  action: z.enum(["add", "remove", "adjust"]),
  quantity: z.coerce.number().int().min(1),
  note: z.string().optional(),
});

export async function recordTransaction(input: z.infer<typeof TxnSchema>) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const data = TxnSchema.parse(input);

  const item = await db.item.findUnique({ where: { id: data.itemId } });
  if (!item) throw new Error("Item not found");

  let newQty = item.quantity;
  if (data.action === "add") newQty = item.quantity + data.quantity;
  else if (data.action === "remove") newQty = Math.max(0, item.quantity - data.quantity);
  else newQty = data.quantity; // adjust = set to value

  await db.$transaction([
    db.item.update({ where: { id: item.id }, data: { quantity: newQty } }),
    db.transaction.create({
      data: {
        itemId: item.id,
        userId: session.user.id,
        action: data.action,
        quantity: data.quantity,
        note: data.note?.trim() || null,
      },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/items");
  revalidatePath(`/items/${item.id}`);
  revalidatePath("/audit");
  revalidatePath("/locations");

  return { ok: true, newQty };
}
