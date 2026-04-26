"use server";

import Papa from "papaparse";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export type ImportResult = {
  created: number;
  updated: number;
  skipped: number;
  errors: { row: number; message: string }[];
};

type Row = {
  sku?: string;
  name?: string;
  description?: string;
  unit?: string;
  quantity?: string;
  minQuantity?: string;
  expiryDate?: string;
  category?: string;
  location?: string;
};

function parseDateOrNull(v: string | undefined): Date | null {
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

export async function importCsv(csvText: string): Promise<ImportResult> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    throw new Error("Admin only");
  }

  const parsed = Papa.parse<Row>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  const result: ImportResult = { created: 0, updated: 0, skipped: 0, errors: [] };

  for (let i = 0; i < parsed.data.length; i++) {
    const row = parsed.data[i];
    const lineNo = i + 2; // header is row 1
    try {
      const sku = row.sku?.trim();
      const name = row.name?.trim();
      if (!sku || !name) {
        result.skipped++;
        result.errors.push({ row: lineNo, message: "Missing sku or name" });
        continue;
      }

      let categoryId: string | null = null;
      if (row.category?.trim()) {
        const cat = await db.category.upsert({
          where: { name: row.category.trim() },
          update: {},
          create: { name: row.category.trim() },
        });
        categoryId = cat.id;
      }

      let locationId: string | null = null;
      if (row.location?.trim()) {
        const loc = await db.location.upsert({
          where: { name: row.location.trim() },
          update: {},
          create: { name: row.location.trim() },
        });
        locationId = loc.id;
      }

      const data = {
        name,
        description: row.description?.trim() || null,
        unit: row.unit?.trim() || "each",
        quantity: Number.isFinite(Number(row.quantity)) ? Math.max(0, parseInt(row.quantity!)) : 0,
        minQuantity: Number.isFinite(Number(row.minQuantity)) ? Math.max(0, parseInt(row.minQuantity!)) : 0,
        expiryDate: parseDateOrNull(row.expiryDate),
        categoryId,
        locationId,
      };

      const existing = await db.item.findUnique({ where: { sku } });
      if (existing) {
        const qtyDelta = data.quantity - existing.quantity;
        await db.item.update({ where: { sku }, data });
        if (qtyDelta !== 0) {
          await db.transaction.create({
            data: {
              itemId: existing.id,
              userId: session.user.id,
              action: qtyDelta > 0 ? "add" : "remove",
              quantity: Math.abs(qtyDelta),
              note: `CSV import qty change`,
            },
          });
        }
        result.updated++;
      } else {
        const item = await db.item.create({ data: { sku, ...data } });
        if (data.quantity > 0) {
          await db.transaction.create({
            data: {
              itemId: item.id,
              userId: session.user.id,
              action: "add",
              quantity: data.quantity,
              note: "CSV import — initial",
            },
          });
        }
        result.created++;
      }
    } catch (e) {
      result.skipped++;
      result.errors.push({ row: lineNo, message: e instanceof Error ? e.message : "Unknown error" });
    }
  }

  revalidatePath("/items");
  revalidatePath("/locations");
  revalidatePath("/");
  return result;
}
