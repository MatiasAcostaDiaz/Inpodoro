"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { createTagSchema } from "@/lib/validations/task";

export async function createTag(formData: { name: string; color: string }) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const parsed = createTagSchema.safeParse(formData);
  if (!parsed.success) return { error: parsed.error.errors[0].message };

  const existing = await prisma.tag.findUnique({
    where: { name_userId: { name: parsed.data.name, userId: session.user.id } },
  });
  if (existing) return { error: "Ya existe una etiqueta con ese nombre" };

  const tag = await prisma.tag.create({
    data: { ...parsed.data, userId: session.user.id },
  });

  revalidatePath("/tasks");
  return { success: true, tag };
}

export async function getTags() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  return prisma.tag.findMany({
    where: { userId: session.user.id },
    orderBy: { name: "asc" },
  });
}

export async function deleteTag(tagId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  await prisma.tag.deleteMany({
    where: { id: tagId, userId: session.user.id },
  });

  revalidatePath("/tasks");
  return { success: true };
}
