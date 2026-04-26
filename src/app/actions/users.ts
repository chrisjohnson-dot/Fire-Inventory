"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const NewUserSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(200),
  role: z.enum(["admin", "member"]).default("member"),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    throw new Error("Admin only");
  }
  return session;
}

export async function createUser(input: unknown) {
  await requireAdmin();
  const data = NewUserSchema.parse(input);
  const passwordHash = await bcrypt.hash(data.password, 10);
  await db.user.create({
    data: {
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      passwordHash,
      role: data.role,
    },
  });
  revalidatePath("/admin/users");
}

export async function toggleUserActive(id: string) {
  await requireAdmin();
  const u = await db.user.findUnique({ where: { id } });
  if (!u) throw new Error("Not found");
  await db.user.update({ where: { id }, data: { active: !u.active } });
  revalidatePath("/admin/users");
}

export async function resetUserPassword(id: string, newPassword: string) {
  await requireAdmin();
  if (newPassword.length < 6) throw new Error("Password too short");
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await db.user.update({ where: { id }, data: { passwordHash } });
  revalidatePath("/admin/users");
}
